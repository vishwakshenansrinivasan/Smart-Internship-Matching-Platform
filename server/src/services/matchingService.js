import { normalizeSkill, normalizeSkillList, normalizeKeyword } from '../utils/skillNormalizer.js';

/**
 * Smart Internship Matching Service
 * Implements weighted scoring (0-100%):
 *  - Required skills overlap: 50%
 *  - Preferred skills overlap: 15%
 *  - Interest/domain alignment: 15%
 *  - Eligibility (CGPA, year): 10%
 *  - Location/duration preference: 10%
 *
 * Hard filter: checks minimum CGPA and eligible academic years.
 */

export class MatchingService {
  /**
   * Evaluates match between a student profile and an internship.
   * @param {Object} student - Student profile object
   * @param {Object} internship - Internship posting object
   * @returns {Object} Full matching assessment
   */
  static calculateMatch(student, internship) {
    if (!student || !internship) {
      throw new Error('Student profile and Internship are required for match evaluation');
    }

    // 1. Hard Eligibility Check
    const ineligibilityReasons = [];
    const minCgpa = Number(internship.minCgpa) || 0;
    const studentCgpa = Number(student.cgpa) || 0;

    if (minCgpa > 0 && studentCgpa < minCgpa) {
      ineligibilityReasons.push(
        `CGPA of ${studentCgpa.toFixed(2)} is below minimum requirement of ${minCgpa.toFixed(2)}`
      );
    }

    const eligibleYears = Array.isArray(internship.eligibleYears) && internship.eligibleYears.length > 0
      ? internship.eligibleYears.map(Number)
      : null;
    const studentYear = Number(student.year);

    if (eligibleYears && studentYear && !eligibleYears.includes(studentYear)) {
      ineligibilityReasons.push(
        `Year ${studentYear} is not eligible. Accepted years: [${eligibleYears.join(', ')}]`
      );
    }

    const isEligible = ineligibilityReasons.length === 0;

    // 2. Skills Normalization & Overlap
    const studentSkills = normalizeSkillList(student.skills || []);
    const requiredSkills = normalizeSkillList(internship.requiredSkills || []);
    const preferredSkills = normalizeSkillList(internship.preferredSkills || []);

    // Required Skills (Weight: 50%)
    const matchedRequiredSkills = requiredSkills.filter(skill => studentSkills.includes(skill));
    const missingRequiredSkills = requiredSkills.filter(skill => !studentSkills.includes(skill));
    
    let requiredSkillsScore = 50;
    if (requiredSkills.length > 0) {
      const ratio = matchedRequiredSkills.length / requiredSkills.length;
      requiredSkillsScore = Math.round(ratio * 50 * 10) / 10;
    }

    // Preferred Skills (Weight: 15%)
    const matchedPreferredSkills = preferredSkills.filter(skill => studentSkills.includes(skill));
    const missingPreferredSkills = preferredSkills.filter(skill => !studentSkills.includes(skill));

    let preferredSkillsScore = 15;
    if (preferredSkills.length > 0) {
      const ratio = matchedPreferredSkills.length / preferredSkills.length;
      preferredSkillsScore = Math.round(ratio * 15 * 10) / 10;
    }

    // 3. Interest & Domain Alignment (Weight: 15%)
    let interestScore = 0;
    const studentInterests = (student.interests || []).map(normalizeKeyword);
    const internshipDomain = normalizeKeyword(internship.domain || '');
    const internshipTitle = normalizeKeyword(internship.title || '');

    const domainMatched = studentInterests.some(interest => {
      if (!interest) return false;
      return internshipDomain.includes(interest) ||
             interest.includes(internshipDomain) ||
             internshipTitle.includes(interest);
    });

    if (domainMatched) {
      interestScore = 15;
    } else if (studentInterests.length > 0 && internshipDomain.length > 0) {
      // Partial word overlap
      const domainWords = internshipDomain.split(/\s+/).filter(w => w.length > 2);
      const hasPartial = studentInterests.some(interest =>
        domainWords.some(w => interest.includes(w))
      );
      interestScore = hasPartial ? 8 : 2;
    } else {
      interestScore = 7.5; // neutral when unspecified
    }

    // 4. Eligibility Score (Weight: 10%)
    let eligibilityScore = 0;
    if (minCgpa > 0) {
      if (studentCgpa >= minCgpa) {
        eligibilityScore += 5;
        // CGPA excellence scaling bonus
        if (studentCgpa >= minCgpa + 1.0 || studentCgpa >= 8.5) {
          eligibilityScore = Math.min(10, eligibilityScore + 1);
        }
      }
    } else {
      eligibilityScore += 5;
    }

    if (eligibleYears) {
      if (eligibleYears.includes(studentYear)) {
        eligibilityScore += 5;
      }
    } else {
      eligibilityScore += 5;
    }
    eligibilityScore = Math.min(10, eligibilityScore);

    // 5. Location & Duration Preference (Weight: 10%)
    let locationScore = 0;
    const preferredLocation = (student.preferredLocation || '').toLowerCase().trim();
    const internshipLocation = (internship.location || '').toLowerCase().trim();
    const isInternshipRemote = Boolean(internship.isRemote);
    const prefersRemote = Boolean(student.preferredRemote);

    if (prefersRemote && isInternshipRemote) {
      locationScore = 5;
    } else if (
      preferredLocation &&
      (preferredLocation === 'any' ||
       preferredLocation === 'flexible' ||
       internshipLocation.includes(preferredLocation) ||
       preferredLocation.includes(internshipLocation))
    ) {
      locationScore = 5;
    } else if (isInternshipRemote) {
      locationScore = 4; // Remote is usually adaptable
    } else {
      locationScore = 1.5;
    }

    let durationScore = 5;
    const studentDuration = Number(student.preferredDuration);
    const internshipDuration = Number(internship.durationMonths);

    if (studentDuration && internshipDuration) {
      const diff = Math.abs(studentDuration - internshipDuration);
      if (diff === 0) {
        durationScore = 5;
      } else if (diff <= 1) {
        durationScore = 4;
      } else if (diff <= 2) {
        durationScore = 2.5;
      } else {
        durationScore = 1;
      }
    }

    const preferenceScore = Math.min(10, locationScore + durationScore);

    // Total Composite Score
    const rawTotal = requiredSkillsScore + preferredSkillsScore + interestScore + eligibilityScore + preferenceScore;
    const matchScore = Math.min(100, Math.max(0, Math.round(rawTotal)));

    // Generate human-readable reason
    const humanReadableReason = this.generateExplanation({
      matchScore,
      isEligible,
      ineligibilityReasons,
      matchedRequiredSkills,
      missingRequiredSkills,
      matchedPreferredSkills,
      interestScore,
      domain: internship.domain,
      title: internship.title
    });

    return {
      score: matchScore,
      isEligible,
      ineligibilityReasons,
      breakdown: {
        requiredSkillsScore: Math.round(requiredSkillsScore * 10) / 10,
        preferredSkillsScore: Math.round(preferredSkillsScore * 10) / 10,
        interestScore: Math.round(interestScore * 10) / 10,
        eligibilityScore: Math.round(eligibilityScore * 10) / 10,
        preferenceScore: Math.round(preferenceScore * 10) / 10,
        maxScores: {
          requiredSkills: 50,
          preferredSkills: 15,
          interest: 15,
          eligibility: 10,
          preference: 10
        }
      },
      skillsSummary: {
        matchedRequiredSkills,
        missingRequiredSkills,
        matchedPreferredSkills,
        missingPreferredSkills,
        totalRequiredCount: requiredSkills.length,
        totalPreferredCount: preferredSkills.length
      },
      humanReadableReason
    };
  }

  /**
   * Generates a clear, user-friendly natural language reason for the match result.
   */
  static generateExplanation(params) {
    const {
      matchScore,
      isEligible,
      ineligibilityReasons,
      matchedRequiredSkills,
      missingRequiredSkills,
      matchedPreferredSkills,
      interestScore,
      domain
    } = params;

    if (!isEligible) {
      return `Ineligible for this role: ${ineligibilityReasons.join('; ')}.`;
    }

    const reqTotal = matchedRequiredSkills.length + missingRequiredSkills.length;
    let skillText = '';
    if (reqTotal > 0) {
      if (missingRequiredSkills.length === 0) {
        skillText = `You possess all ${reqTotal} required skills (${matchedRequiredSkills.slice(0, 3).join(', ')}${matchedRequiredSkills.length > 3 ? '...' : ''}).`;
      } else {
        skillText = `You match ${matchedRequiredSkills.length} of ${reqTotal} required skills. Missing: ${missingRequiredSkills.slice(0, 3).join(', ')}.`;
      }
    } else {
      skillText = 'No specific prerequisites specified.';
    }

    let prefText = '';
    if (matchedPreferredSkills.length > 0) {
      prefText = ` Plus bonus matched preferred skills: ${matchedPreferredSkills.slice(0, 2).join(', ')}.`;
    }

    let interestText = '';
    if (interestScore >= 12) {
      interestText = ` Your interests strongly align with the ${domain || 'target'} domain.`;
    }

    if (matchScore >= 80) {
      return `Strong ${matchScore}% match! ${skillText}${prefText}${interestText} Meets all eligibility thresholds.`;
    } else if (matchScore >= 60) {
      return `Good ${matchScore}% match. ${skillText}${prefText}${interestText}`;
    } else if (matchScore >= 40) {
      return `Moderate ${matchScore}% match. ${skillText} Upskilling in missing areas will improve candidacy.`;
    } else {
      return `Low ${matchScore}% fit. Missing key requirements (${missingRequiredSkills.slice(0, 4).join(', ')}).`;
    }
  }

  /**
   * Evaluates and ranks a list of internships for a student.
   * If excludeIneligible is true, excludes hard-fails.
   * @param {Object} studentProfile
   * @param {Array} internships
   * @param {Object} options
   * @returns {Array} Ranked internships with scores
   */
  static rankInternshipsForStudent(studentProfile, internships, options = { excludeIneligible: true }) {
    if (!studentProfile || !Array.isArray(internships)) return [];

    const scoredList = internships.map(internship => {
      const match = this.calculateMatch(studentProfile, internship);
      return {
        internship,
        match
      };
    });

    const filtered = options.excludeIneligible
      ? scoredList.filter(item => item.match.isEligible)
      : scoredList;

    return filtered.sort((a, b) => b.match.score - a.match.score);
  }

  /**
   * Evaluates and ranks a list of applicants for an internship.
   * @param {Object} internship
   * @param {Array} applicants - Array of Application documents with populated studentProfile
   * @returns {Array} Ranked applicants
   */
  static rankApplicantsForInternship(internship, applications) {
    if (!internship || !Array.isArray(applications)) return [];

    const scored = applications.map(app => {
      const profile = app.studentProfile || app.student?.profile || {};
      const match = this.calculateMatch(profile, internship);
      return {
        application: app,
        match
      };
    });

    // Rank eligible applicants higher, then by score descending
    return scored.sort((a, b) => {
      if (a.match.isEligible !== b.match.isEligible) {
        return a.match.isEligible ? -1 : 1;
      }
      return b.match.score - a.match.score;
    });
  }
}

export default MatchingService;
