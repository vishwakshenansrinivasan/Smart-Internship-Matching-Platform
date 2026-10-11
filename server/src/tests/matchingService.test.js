import test from 'node:test';
import assert from 'node:assert/strict';
import { normalizeSkill, normalizeSkillList } from '../utils/skillNormalizer.js';
import { MatchingService } from '../services/matchingService.js';

test('Skill Normalizer', async (t) => {
  await t.test('normalizes aliases correctly', () => {
    assert.equal(normalizeSkill('js'), 'javascript');
    assert.equal(normalizeSkill('ReactJS'), 'react');
    assert.equal(normalizeSkill('  NODE.JS  '), 'node.js');
    assert.equal(normalizeSkill('Py'), 'python');
    assert.equal(normalizeSkill('ML'), 'machine learning');
    assert.equal(normalizeSkill('k8s'), 'kubernetes');
    assert.equal(normalizeSkill('AWS'), 'aws');
  });

  await t.test('deduplicates and cleans list', () => {
    const raw = ['JS', 'JavaScript', 'react', 'ReactJS', 'css3', '  '];
    const cleaned = normalizeSkillList(raw);
    assert.deepEqual(cleaned, ['javascript', 'react', 'css']);
  });
});

test('Matching Engine: High fit candidate', () => {
  const student = {
    name: 'Aarav Sharma',
    cgpa: 9.2,
    year: 3,
    skills: ['React', 'NodeJS', 'TypeScript', 'MongoDB', 'Docker', 'AWS'],
    interests: ['Web Development', 'Cloud Computing', 'Full Stack'],
    preferredLocation: 'Bangalore',
    preferredRemote: false,
    preferredDuration: 6
  };

  const internship = {
    title: 'Full Stack Developer Intern',
    domain: 'Web Development',
    requiredSkills: ['react', 'node.js', 'mongodb'],
    preferredSkills: ['docker', 'aws'],
    minCgpa: 8.0,
    eligibleYears: [3, 4],
    location: 'Bangalore',
    isRemote: false,
    durationMonths: 6
  };

  const match = MatchingService.calculateMatch(student, internship);

  assert.equal(match.isEligible, true);
  assert.equal(match.ineligibilityReasons.length, 0);
  assert.equal(match.skillsSummary.missingRequiredSkills.length, 0);
  assert.ok(match.score >= 90, `Expected score >= 90, got ${match.score}`);
  assert.equal(match.breakdown.requiredSkillsScore, 50);
  assert.equal(match.breakdown.preferredSkillsScore, 15);
  assert.ok(match.humanReadableReason.includes('Strong'));
});

test('Matching Engine: Hard filter disqualification on CGPA', () => {
  const student = {
    cgpa: 6.8,
    year: 3,
    skills: ['Python', 'Machine Learning', 'TensorFlow'],
    interests: ['AI'],
    preferredLocation: 'Remote',
    preferredRemote: true,
    preferredDuration: 3
  };

  const internship = {
    title: 'AI Research Intern',
    domain: 'Artificial Intelligence',
    requiredSkills: ['python', 'machine learning'],
    preferredSkills: ['pytorch'],
    minCgpa: 8.0,
    eligibleYears: [3, 4],
    location: 'Remote',
    isRemote: true,
    durationMonths: 3
  };

  const match = MatchingService.calculateMatch(student, internship);

  assert.equal(match.isEligible, false);
  assert.ok(match.ineligibilityReasons.some(r => r.includes('CGPA of 6.80 is below minimum requirement of 8.00')));
  assert.ok(match.humanReadableReason.includes('Ineligible'));
});

test('Matching Engine: Hard filter disqualification on Year', () => {
  const student = {
    cgpa: 8.5,
    year: 1, // 1st year
    skills: ['Java', 'Spring Boot'],
    interests: ['Backend'],
    preferredLocation: 'Pune',
    preferredRemote: false,
    preferredDuration: 6
  };

  const internship = {
    title: 'Backend Engineering Intern',
    domain: 'Backend Engineering',
    requiredSkills: ['java'],
    preferredSkills: [],
    minCgpa: 7.0,
    eligibleYears: [3, 4], // Only 3rd and 4th years
    location: 'Pune',
    isRemote: false,
    durationMonths: 6
  };

  const match = MatchingService.calculateMatch(student, internship);

  assert.equal(match.isEligible, false);
  assert.ok(match.ineligibilityReasons.some(r => r.includes('Year 1 is not eligible')));
});

test('Matching Engine: Ranking multiple internships', () => {
  const student = {
    cgpa: 8.5,
    year: 3,
    skills: ['Python', 'SQL', 'Pandas'],
    interests: ['Data Science'],
    preferredLocation: 'Hyderabad',
    preferredRemote: true,
    preferredDuration: 3
  };

  const internships = [
    {
      _id: '1',
      title: 'Frontend React Intern',
      domain: 'Frontend',
      requiredSkills: ['React', 'CSS'],
      preferredSkills: [],
      minCgpa: 7.0,
      eligibleYears: [3],
      location: 'Delhi',
      isRemote: false,
      durationMonths: 6
    },
    {
      _id: '2',
      title: 'Data Science Intern',
      domain: 'Data Science',
      requiredSkills: ['Python', 'SQL'],
      preferredSkills: ['Pandas'],
      minCgpa: 7.5,
      eligibleYears: [3, 4],
      location: 'Hyderabad',
      isRemote: true,
      durationMonths: 3
    }
  ];

  const ranked = MatchingService.rankInternshipsForStudent(student, internships);

  assert.equal(ranked.length, 2);
  assert.equal(ranked[0].internship._id, '2', 'Data Science internship should rank first');
  assert.ok(ranked[0].match.score > ranked[1].match.score);
});
