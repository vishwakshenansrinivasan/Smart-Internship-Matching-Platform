import User from '../models/User.js';
import StudentProfile from '../models/StudentProfile.js';
import CompanyProfile from '../models/CompanyProfile.js';
import Internship from '../models/Internship.js';
import Application from '../models/Application.js';
import SavedInternship from '../models/SavedInternship.js';
import MatchingService from '../services/matchingService.js';

export const seedDatabase = async () => {
  console.log('[Seed] Clearing existing collections...');
  await Promise.all([
    User.deleteMany({}),
    StudentProfile.deleteMany({}),
    CompanyProfile.deleteMany({}),
    Internship.deleteMany({}),
    Application.deleteMany({}),
    SavedInternship.deleteMany({})
  ]);

  console.log('[Seed] Creating Administrator user...');
  const adminUser = await User.create({
    name: 'Platform Administrator',
    email: 'admin@example.com',
    password: 'password123',
    role: 'admin',
    status: 'active'
  });

  console.log('[Seed] Creating 5 Tech Companies...');
  const companyData = [
    {
      name: 'Nexus AI Technologies',
      email: 'recruiter@nexusai.io',
      companyEmail: 'recruiter@example.com', // Demo recruiter alias
      industry: 'Artificial Intelligence & Deep Tech',
      location: 'Bangalore, India',
      website: 'https://nexusai.io',
      size: '250-500 employees',
      description: 'Building generative AI foundations, autonomous enterprise agents, and deep learning analytics.'
    },
    {
      name: 'CloudScale Systems',
      email: 'careers@cloudscale.com',
      industry: 'Cloud Infrastructure & DevOps',
      location: 'Hyderabad, India',
      website: 'https://cloudscale.com',
      size: '500-1000 employees',
      description: 'Hyperscale cloud platform engineering, Kubernetes orchestration, and continuous delivery toolchains.'
    },
    {
      name: 'FinPulse Innovations',
      email: 'talent@finpulse.com',
      industry: 'FinTech & Payments',
      location: 'Mumbai, India',
      website: 'https://finpulse.com',
      size: '100-250 employees',
      description: 'High-frequency transaction infrastructure, neo-banking APIs, and fraud detection algorithms.'
    },
    {
      name: 'HealthCore Digital',
      email: 'hiring@healthcore.org',
      industry: 'HealthTech & Bioinformatics',
      location: 'Pune, India',
      website: 'https://healthcore.org',
      size: '50-150 employees',
      description: 'Digitizing medical workflows, telemedicine pipelines, and predictive patient diagnostics.'
    },
    {
      name: 'CyberShield Security',
      email: 'sec-careers@cybershield.net',
      industry: 'Cybersecurity & Defense',
      location: 'Delhi NCR, India',
      website: 'https://cybershield.net',
      size: '100-300 employees',
      description: 'Next-generation threat detection, zero-trust network architectures, and cloud vulnerability scanning.'
    }
  ];

  const createdCompanies = [];

  for (let i = 0; i < companyData.length; i++) {
    const c = companyData[i];
    const user = await User.create({
      name: c.name,
      email: i === 0 ? 'recruiter@example.com' : c.email, // i=0 is demo company account
      password: 'password123',
      role: 'company',
      status: 'active'
    });

    const profile = await CompanyProfile.create({
      user: user._id,
      companyName: c.name,
      industry: c.industry,
      location: c.location,
      website: c.website,
      size: c.size,
      description: c.description,
      verificationStatus: 'approved'
    });

    createdCompanies.push({ user, profile });
  }

  console.log('[Seed] Creating 16 Student Profiles...');
  const studentsRaw = [
    {
      name: 'Aarav Sharma', // Demo student
      email: 'student@example.com',
      college: 'Indian Institute of Technology, Bombay',
      degree: 'B.Tech Computer Science & Engineering',
      year: 3,
      cgpa: 9.2,
      skills: ['JavaScript', 'React', 'Node.js', 'TypeScript', 'MongoDB', 'Docker', 'Python', 'Tailwind CSS'],
      interests: ['Web Development', 'Full Stack', 'Cloud Computing', 'Software Engineering'],
      preferredLocation: 'Bangalore',
      preferredRemote: true,
      preferredDuration: 6,
      bio: 'Enthusiastic full-stack engineer passionate about scalable microservices, reactive UI, and clean architectures.'
    },
    {
      name: 'Ananya Iyer',
      email: 'ananya.iyer@example.com',
      college: 'BITS Pilani',
      degree: 'B.E. Computer Science',
      year: 4,
      cgpa: 9.5,
      skills: ['Python', 'TensorFlow', 'PyTorch', 'Machine Learning', 'NLP', 'Pandas', 'NumPy'],
      interests: ['Artificial Intelligence', 'Natural Language Processing', 'Data Science'],
      preferredLocation: 'Bangalore',
      preferredRemote: true,
      preferredDuration: 6,
      bio: 'ML researcher with multiple published papers in transformer models and tabular classification.'
    },
    {
      name: 'Rohan Verma',
      email: 'rohan.verma@example.com',
      college: 'Delhi Technological University',
      degree: 'B.Tech Information Technology',
      year: 3,
      cgpa: 8.4,
      skills: ['Docker', 'Kubernetes', 'AWS', 'Linux', 'Go', 'CI/CD', 'Git'],
      interests: ['DevOps', 'Cloud Computing', 'Distributed Systems'],
      preferredLocation: 'Hyderabad',
      preferredRemote: false,
      preferredDuration: 3,
      bio: 'Cloud architecture enthusiast focusing on Kubernetes cluster hardening and automated infrastructure.'
    },
    {
      name: 'Priya Nambiar',
      email: 'priya.n@example.com',
      college: 'NIT Trichy',
      degree: 'B.Tech Computer Science',
      year: 3,
      cgpa: 8.8,
      skills: ['React', 'TypeScript', 'Next.js', 'Tailwind CSS', 'Redux', 'UI/UX', 'Figma'],
      interests: ['Frontend Engineering', 'Web Development', 'UI/UX Design'],
      preferredLocation: 'Bangalore',
      preferredRemote: true,
      preferredDuration: 4,
      bio: 'Design-driven frontend developer obsessive about pixel-perfect interactive experiences.'
    },
    {
      name: 'Karan Patel',
      email: 'karan.patel@example.com',
      college: 'IIT Roorkee',
      degree: 'B.Tech Electrical & Computer Engineering',
      year: 4,
      cgpa: 8.1,
      skills: ['Java', 'Spring Boot', 'PostgreSQL', 'Microservices', 'Redis', 'Docker', 'Kafka'],
      interests: ['Backend Engineering', 'FinTech', 'High Throughput Systems'],
      preferredLocation: 'Mumbai',
      preferredRemote: false,
      preferredDuration: 6,
      bio: 'Backend specialist with experience building low latency ledger processing pipelines.'
    },
    {
      name: 'Sneha Roy',
      email: 'sneha.roy@example.com',
      college: 'Jadavpur University',
      degree: 'B.Tech Computer Science',
      year: 2,
      cgpa: 7.6,
      skills: ['Python', 'SQL', 'Data Analysis', 'Tableau', 'Power BI', 'Pandas'],
      interests: ['Data Analytics', 'Business Intelligence'],
      preferredLocation: 'Kolkata',
      preferredRemote: true,
      preferredDuration: 2,
      bio: 'Junior year data enthusiast who loves transforming unstructured records into executive insights.'
    },
    {
      name: 'Vikramaditya Rao',
      email: 'vikram.rao@example.com',
      college: 'IIIT Hyderabad',
      degree: 'B.Tech Computer Science',
      year: 4,
      cgpa: 9.6,
      skills: ['C++', 'Python', 'Computer Vision', 'PyTorch', 'OpenCV', 'Deep Learning'],
      interests: ['Artificial Intelligence', 'Autonomous Systems', 'Robotics'],
      preferredLocation: 'Bangalore',
      preferredRemote: false,
      preferredDuration: 6,
      bio: 'Competitive programmer and CV engineer working on multi-object real-time tracking.'
    },
    {
      name: 'Meera Deshmukh',
      email: 'meera.d@example.com',
      college: 'COEP Pune',
      degree: 'B.Tech Information Technology',
      year: 3,
      cgpa: 8.3,
      skills: ['React Native', 'JavaScript', 'React', 'Mobile Development', 'Firebase', 'Redux'],
      interests: ['Mobile App Development', 'Product Design'],
      preferredLocation: 'Pune',
      preferredRemote: true,
      preferredDuration: 3,
      bio: 'Cross-platform mobile developer with 3 production applications published on Play Store.'
    },
    {
      name: 'Arjun Sen',
      email: 'arjun.sen@example.com',
      college: 'IIT Kharagpur',
      degree: 'B.Tech Computer Science',
      year: 3,
      cgpa: 8.9,
      skills: ['Linux', 'Python', 'C', 'Networking', 'Cybersecurity', 'Wireshark', 'Docker'],
      interests: ['Cybersecurity', 'Network Security', 'Penetration Testing'],
      preferredLocation: 'Delhi',
      preferredRemote: true,
      preferredDuration: 4,
      bio: 'Active CTF participant with offensive security certifications and bug bounty recognitions.'
    },
    {
      name: 'Tanya Malhotra',
      email: 'tanya.m@example.com',
      college: 'Manipal Institute of Technology',
      degree: 'B.Tech Computer Science',
      year: 2,
      cgpa: 8.7,
      skills: ['HTML', 'CSS', 'JavaScript', 'React', 'Git', 'Bootstrap'],
      interests: ['Web Development', 'Frontend'],
      preferredLocation: 'Bangalore',
      preferredRemote: true,
      preferredDuration: 2,
      bio: 'Eager sophomore seeking her first industry internship to put responsive web skills into practice.'
    },
    {
      name: 'Devendra Joshi',
      email: 'devendra.j@example.com',
      college: 'VNIT Nagpur',
      degree: 'B.Tech Electronics',
      year: 4,
      cgpa: 7.2,
      skills: ['Python', 'Django', 'PostgreSQL', 'HTML', 'CSS'],
      interests: ['Web Development', 'Backend'],
      preferredLocation: 'Pune',
      preferredRemote: true,
      preferredDuration: 3,
      bio: 'Self-taught programmer transitioning from electronics to enterprise web application development.'
    },
    {
      name: 'Kavita Reddy',
      email: 'kavita.r@example.com',
      college: 'Osmania University',
      degree: 'B.Tech Computer Science',
      year: 3,
      cgpa: 9.0,
      skills: ['Python', 'Machine Learning', 'Scikit-Learn', 'SQL', 'FastAPI'],
      interests: ['Artificial Intelligence', 'Data Science'],
      preferredLocation: 'Hyderabad',
      preferredRemote: true,
      preferredDuration: 6,
      bio: 'Data scientist who loves operationalizing ML models behind high-speed FastAPI endpoints.'
    },
    {
      name: 'Gaurav Kulkarni',
      email: 'gaurav.k@example.com',
      college: 'PES University, Bangalore',
      degree: 'B.Tech Computer Science',
      year: 3,
      cgpa: 8.4,
      skills: ['Node.js', 'Express', 'MongoDB', 'GraphQL', 'AWS', 'Docker'],
      interests: ['Backend Engineering', 'Cloud Computing'],
      preferredLocation: 'Bangalore',
      preferredRemote: false,
      preferredDuration: 6,
      bio: 'Passionate about microservices architecture and resilient distributed caching schemes.'
    },
    {
      name: 'Nisha Gupta',
      email: 'nisha.g@example.com',
      college: 'Thapar Institute',
      degree: 'B.Tech Software Engineering',
      year: 4,
      cgpa: 8.6,
      skills: ['React', 'Next.js', 'Node.js', 'PostgreSQL', 'Tailwind CSS', 'TypeScript'],
      interests: ['Full Stack', 'Web Development'],
      preferredLocation: 'Gurgaon',
      preferredRemote: true,
      preferredDuration: 6,
      bio: 'Full stack practitioner creating modern Jamstack and serverless web applications.'
    },
    {
      name: 'Aditya Singhal',
      email: 'aditya.s@example.com',
      college: 'NSUT Delhi',
      degree: 'B.Tech Information Technology',
      year: 1, // 1st year student (great for testing eligibility gating)
      cgpa: 8.9,
      skills: ['C++', 'Python', 'Data Structures', 'Algorithms'],
      interests: ['Competitive Programming', 'Software Engineering'],
      preferredLocation: 'Delhi',
      preferredRemote: true,
      preferredDuration: 2,
      bio: 'Competitive coding enthusiast eager to learn production-grade frameworks.'
    },
    {
      name: 'Ishaan Chopra',
      email: 'ishaan.c@example.com',
      college: 'SRM University',
      degree: 'B.Tech Computer Science',
      year: 3,
      cgpa: 6.8, // Low CGPA (great for testing CGPA cutoff filter)
      skills: ['Python', 'Docker', 'Kubernetes', 'Linux', 'AWS'],
      interests: ['DevOps', 'Cloud Computing'],
      preferredLocation: 'Bangalore',
      preferredRemote: true,
      preferredDuration: 3,
      bio: 'Cloud automation practitioner with hands-on homelab Kubernetes cluster experiments.'
    }
  ];

  const createdStudents = [];

  for (const s of studentsRaw) {
    const user = await User.create({
      name: s.name,
      email: s.email,
      password: 'password123',
      role: 'student',
      status: 'active'
    });

    const profile = await StudentProfile.create({
      user: user._id,
      college: s.college,
      degree: s.degree,
      year: s.year,
      cgpa: s.cgpa,
      skills: s.skills,
      interests: s.interests,
      preferredLocation: s.preferredLocation,
      preferredRemote: s.preferredRemote,
      preferredDuration: s.preferredDuration,
      bio: s.bio,
      resumeLink: `https://storage.platform.edu/resumes/${user._id}.pdf`,
      githubUrl: `https://github.com/${s.name.toLowerCase().replace(/\s+/g, '')}`,
      linkedinUrl: `https://linkedin.com/in/${s.name.toLowerCase().replace(/\s+/g, '-')}`
    });

    createdStudents.push({ user, profile });
  }

  console.log('[Seed] Creating 22+ Realistic Internships across domains...');
  const internshipsData = [
    // Nexus AI Postings
    {
      companyIndex: 0,
      title: 'Full Stack Web Developer Intern',
      domain: 'Web Development',
      description: 'Join our flagship engineering squad building modern web interfaces for our enterprise AI portal. You will build responsive React dashboards, write Node.js REST services, and interact with MongoDB clusters.',
      requiredSkills: ['React', 'Node.js', 'TypeScript', 'MongoDB'],
      preferredSkills: ['Docker', 'Tailwind CSS', 'AWS'],
      minCgpa: 8.0,
      eligibleYears: [3, 4],
      location: 'Bangalore',
      isRemote: true,
      durationMonths: 6,
      stipend: 35000,
      openings: 3
    },
    {
      companyIndex: 0,
      title: 'AI / Machine Learning Research Intern',
      domain: 'Artificial Intelligence',
      description: 'Collaborate with senior researchers to train, benchmark, and deploy large language models and transformer architectures for multi-modal text and vision reasoning.',
      requiredSkills: ['Python', 'PyTorch', 'Machine Learning', 'NLP'],
      preferredSkills: ['TensorFlow', 'Docker', 'Transformers'],
      minCgpa: 8.5,
      eligibleYears: [3, 4],
      location: 'Bangalore',
      isRemote: false,
      durationMonths: 6,
      stipend: 45000,
      openings: 2
    },
    {
      companyIndex: 0,
      title: 'Computer Vision Engineer Intern',
      domain: 'Artificial Intelligence',
      description: 'Work on edge camera perception, real-time object detection models (YOLO, SAM), and visual telemetry tracking using PyTorch and OpenCV.',
      requiredSkills: ['Python', 'Computer Vision', 'PyTorch', 'OpenCV'],
      preferredSkills: ['C++', 'TensorRT', 'Docker'],
      minCgpa: 8.0,
      eligibleYears: [3, 4],
      location: 'Bangalore',
      isRemote: false,
      durationMonths: 6,
      stipend: 40000,
      openings: 2
    },
    {
      companyIndex: 0,
      title: 'Data Science & Analytics Intern',
      domain: 'Data Science',
      description: 'Analyze telemetry and user interaction logs from over 2M active sessions. Build regression models, automated ETL workflows, and executive dashboards.',
      requiredSkills: ['Python', 'Pandas', 'SQL', 'Data Analysis'],
      preferredSkills: ['Scikit-Learn', 'Tableau', 'FastAPI'],
      minCgpa: 7.5,
      eligibleYears: [2, 3, 4],
      location: 'Bangalore',
      isRemote: true,
      durationMonths: 3,
      stipend: 30000,
      openings: 2
    },
    {
      companyIndex: 0,
      title: 'NLP & Conversational AI Intern',
      domain: 'Artificial Intelligence',
      description: 'Fine-tune pre-trained language models, build retrieval-augmented generation (RAG) pipelines, and integrate vector embeddings (Chroma, Pinecone).',
      requiredSkills: ['Python', 'NLP', 'Machine Learning'],
      preferredSkills: ['LangChain', 'FastAPI', 'PyTorch'],
      minCgpa: 8.0,
      eligibleYears: [3, 4],
      location: 'Bangalore',
      isRemote: true,
      durationMonths: 6,
      stipend: 38000,
      openings: 2
    },

    // CloudScale Systems Postings
    {
      companyIndex: 1,
      title: 'DevOps & Cloud Infrastructure Intern',
      domain: 'DevOps',
      description: 'Automate multi-region AWS infrastructure using Terraform and Ansible. Containerize distributed applications and build reliable GitLab CI/CD pipelines.',
      requiredSkills: ['Docker', 'Kubernetes', 'AWS', 'Linux'],
      preferredSkills: ['Go', 'CI/CD', 'Terraform'],
      minCgpa: 7.5,
      eligibleYears: [3, 4],
      location: 'Hyderabad',
      isRemote: true,
      durationMonths: 6,
      stipend: 32000,
      openings: 3
    },
    {
      companyIndex: 1,
      title: 'Site Reliability Engineering (SRE) Intern',
      domain: 'DevOps',
      description: 'Monitor high availability systems, configure Prometheus / Grafana alerts, optimize Linux kernel network parameters, and participate in blameless post-mortems.',
      requiredSkills: ['Linux', 'Docker', 'Python', 'Networking'],
      preferredSkills: ['Kubernetes', 'Go', 'AWS'],
      minCgpa: 7.8,
      eligibleYears: [3, 4],
      location: 'Hyderabad',
      isRemote: false,
      durationMonths: 6,
      stipend: 35000,
      openings: 2
    },
    {
      companyIndex: 1,
      title: 'Distributed Systems Intern (Go & gRPC)',
      domain: 'Backend Engineering',
      description: 'Engineer high-throughput streaming pipelines, Raft consensus nodes, and custom gRPC microservices in Golang for cloud data synchronization.',
      requiredSkills: ['Go', 'Docker', 'Linux'],
      preferredSkills: ['Kubernetes', 'gRPC', 'Distributed Systems'],
      minCgpa: 8.2,
      eligibleYears: [3, 4],
      location: 'Hyderabad',
      isRemote: true,
      durationMonths: 6,
      stipend: 40000,
      openings: 2
    },
    {
      companyIndex: 1,
      title: 'Kubernetes Platform Engineering Intern',
      domain: 'DevOps',
      description: 'Develop custom Kubernetes operators, configure Istio service mesh routing, and maintain zero-downtime rolling deployment clusters.',
      requiredSkills: ['Kubernetes', 'Docker', 'Go'],
      preferredSkills: ['Helm', 'Linux', 'AWS'],
      minCgpa: 8.0,
      eligibleYears: [3, 4],
      location: 'Hyderabad',
      isRemote: true,
      durationMonths: 4,
      stipend: 36000,
      openings: 1
    },

    // FinPulse Innovations Postings
    {
      companyIndex: 2,
      title: 'Fintech Backend Engineer Intern',
      domain: 'Backend Engineering',
      description: 'Build double-entry ledger databases, integrate payment gateway webhooks (UPI, Cards), and write resilient transactional Java Spring Boot services.',
      requiredSkills: ['Java', 'Spring Boot', 'PostgreSQL', 'SQL'],
      preferredSkills: ['Redis', 'Microservices', 'Kafka', 'Docker'],
      minCgpa: 8.0,
      eligibleYears: [3, 4],
      location: 'Mumbai',
      isRemote: false,
      durationMonths: 6,
      stipend: 38000,
      openings: 3
    },
    {
      companyIndex: 2,
      title: 'Full Stack Payments Platform Intern',
      domain: 'Web Development',
      description: 'Develop merchant checkout portals and real-time reconciliation dashboards using React, Node.js, and PostgreSQL.',
      requiredSkills: ['React', 'Node.js', 'PostgreSQL', 'TypeScript'],
      preferredSkills: ['Tailwind CSS', 'Docker', 'REST API'],
      minCgpa: 7.5,
      eligibleYears: [3, 4],
      location: 'Mumbai',
      isRemote: true,
      durationMonths: 6,
      stipend: 34000,
      openings: 2
    },
    {
      companyIndex: 2,
      title: 'Financial Data Analytics Intern',
      domain: 'Data Science',
      description: 'Build automated anomaly detection for fraudulent payment patterns, consumer credit risk modeling, and daily cash flow prediction.',
      requiredSkills: ['Python', 'SQL', 'Pandas', 'Data Analysis'],
      preferredSkills: ['Scikit-Learn', 'Power BI'],
      minCgpa: 7.8,
      eligibleYears: [2, 3, 4],
      location: 'Mumbai',
      isRemote: true,
      durationMonths: 3,
      stipend: 28000,
      openings: 2
    },
    {
      companyIndex: 2,
      title: 'API Security & Compliance Intern',
      domain: 'Cybersecurity',
      description: 'Audit OAuth2 flows, inspect API payloads for OWASP Top 10 vulnerabilities, and enforce PCI-DSS security compliance on banking endpoints.',
      requiredSkills: ['Cybersecurity', 'REST API', 'Python'],
      preferredSkills: ['Linux', 'Docker', 'Networking'],
      minCgpa: 8.0,
      eligibleYears: [3, 4],
      location: 'Mumbai',
      isRemote: true,
      durationMonths: 4,
      stipend: 30000,
      openings: 1
    },

    // HealthCore Digital Postings
    {
      companyIndex: 3,
      title: 'Frontend React & UI Engineer Intern',
      domain: 'Frontend Engineering',
      description: 'Design and build intuitive patient and doctor portals. Write responsive components with Tailwind CSS, perform accessibility audits, and maintain high Lighthouse scores.',
      requiredSkills: ['React', 'TypeScript', 'Tailwind CSS', 'HTML'],
      preferredSkills: ['Next.js', 'UI/UX', 'Figma'],
      minCgpa: 7.0,
      eligibleYears: [2, 3, 4],
      location: 'Pune',
      isRemote: true,
      durationMonths: 4,
      stipend: 26000,
      openings: 2
    },
    {
      companyIndex: 3,
      title: 'Mobile App Developer (React Native) Intern',
      domain: 'Mobile App Development',
      description: 'Implement telehealth video consultation, offline sync, and push notifications on iOS and Android with React Native and Expo.',
      requiredSkills: ['React Native', 'JavaScript', 'React'],
      preferredSkills: ['TypeScript', 'Mobile Development', 'Redux'],
      minCgpa: 7.2,
      eligibleYears: [2, 3, 4],
      location: 'Pune',
      isRemote: true,
      durationMonths: 3,
      stipend: 25000,
      openings: 2
    },
    {
      companyIndex: 3,
      title: 'Bioinformatics & Clinical Data Intern',
      domain: 'Data Science',
      description: 'Process genomic sequencing datasets and clinical lab records using Python, Scikit-learn, and statistical modeling libraries.',
      requiredSkills: ['Python', 'Data Analysis', 'SQL', 'Pandas'],
      preferredSkills: ['Machine Learning', 'NumPy'],
      minCgpa: 7.5,
      eligibleYears: [3, 4],
      location: 'Pune',
      isRemote: true,
      durationMonths: 6,
      stipend: 28000,
      openings: 1
    },
    {
      companyIndex: 3,
      title: 'Product Design & UI/UX Intern',
      domain: 'UI/UX Design',
      description: 'Conduct user research with clinicians, create high-fidelity interactive Figma prototypes, and establish our design token design system.',
      requiredSkills: ['UI/UX', 'Figma', 'HTML'],
      preferredSkills: ['CSS', 'Wireframing', 'Tailwind CSS'],
      minCgpa: 6.5,
      eligibleYears: [1, 2, 3, 4],
      location: 'Pune',
      isRemote: true,
      durationMonths: 3,
      stipend: 22000,
      openings: 2
    },

    // CyberShield Security Postings
    {
      companyIndex: 4,
      title: 'Cybersecurity Operations (SOC) Intern',
      domain: 'Cybersecurity',
      description: 'Monitor real-time SIEM alerts, triage intrusion attempts, analyze PCAP packet captures, and draft threat intelligence incident reports.',
      requiredSkills: ['Cybersecurity', 'Networking', 'Linux'],
      preferredSkills: ['Python', 'Wireshark', 'Docker'],
      minCgpa: 7.5,
      eligibleYears: [3, 4],
      location: 'Delhi',
      isRemote: true,
      durationMonths: 4,
      stipend: 30000,
      openings: 2
    },
    {
      companyIndex: 4,
      title: 'Penetration Testing & Vulnerability Assessment Intern',
      domain: 'Cybersecurity',
      description: 'Conduct authorized dynamic web application vulnerability testing (DAST), identify SQL injections and XSS, and recommend source code remediation.',
      requiredSkills: ['Cybersecurity', 'Linux', 'Python', 'Web Development'],
      preferredSkills: ['Git', 'Networking', 'Docker'],
      minCgpa: 8.0,
      eligibleYears: [3, 4],
      location: 'Delhi',
      isRemote: false,
      durationMonths: 6,
      stipend: 35000,
      openings: 2
    },
    {
      companyIndex: 4,
      title: 'Cloud Security Engineer Intern',
      domain: 'Cybersecurity',
      description: 'Audit IAM policies, enforce CIS benchmark configurations across AWS/Azure environments, and implement automated security posture checks.',
      requiredSkills: ['AWS', 'Linux', 'Cybersecurity'],
      preferredSkills: ['Docker', 'Python', 'Kubernetes'],
      minCgpa: 7.8,
      eligibleYears: [3, 4],
      location: 'Delhi',
      isRemote: true,
      durationMonths: 6,
      stipend: 32000,
      openings: 2
    },
    {
      companyIndex: 4,
      title: 'Python Automation & Threat Intelligence Intern',
      domain: 'Software Engineering',
      description: 'Write robust Python crawlers, scrape dark web threat feeds, normalize indicators of compromise (IoC), and store them into MongoDB.',
      requiredSkills: ['Python', 'MongoDB', 'REST API'],
      preferredSkills: ['Linux', 'Docker', 'FastAPI'],
      minCgpa: 7.0,
      eligibleYears: [2, 3, 4],
      location: 'Delhi',
      isRemote: true,
      durationMonths: 3,
      stipend: 25000,
      openings: 2
    },
    {
      companyIndex: 0,
      title: 'Junior Web Development Intern (Entry Level)',
      domain: 'Web Development',
      description: 'Great for sophomores and juniors looking to kickstart their full-stack journey. Mentorship provided by senior architects on HTML, CSS, JavaScript, and Node.js.',
      requiredSkills: ['JavaScript', 'HTML', 'CSS'],
      preferredSkills: ['React', 'Git', 'Node.js'],
      minCgpa: 6.5,
      eligibleYears: [1, 2, 3, 4],
      location: 'Bangalore',
      isRemote: true,
      durationMonths: 3,
      stipend: 20000,
      openings: 4
    }
  ];

  const createdInternships = [];

  for (const item of internshipsData) {
    const parentCompany = createdCompanies[item.companyIndex];
    const internship = await Internship.create({
      company: parentCompany.user._id,
      companyProfile: parentCompany.profile._id,
      title: item.title,
      domain: item.domain,
      description: item.description,
      requiredSkills: item.requiredSkills,
      preferredSkills: item.preferredSkills,
      minCgpa: item.minCgpa,
      eligibleYears: item.eligibleYears,
      location: item.location,
      isRemote: item.isRemote,
      durationMonths: item.durationMonths,
      stipend: item.stipend,
      stipendCurrency: 'INR',
      openings: item.openings,
      deadline: new Date(+new Date() + 45 * 86400000),
      status: 'active'
    });

    createdInternships.push(internship);
  }

  console.log('[Seed] Creating 18+ Realistic Applications with Match Scores...');
  // We'll apply several students to various internships, including Aarav Sharma (demo student)
  const applicationsToCreate = [
    // Aarav Sharma (demo student) applications
    {
      studentIndex: 0,
      internshipIndex: 0, // Full Stack Web Developer (Nexus AI) - high fit!
      status: 'Shortlisted',
      coverNote: 'I have built multiple end-to-end full stack projects with React, Node, and MongoDB. I am deeply interested in Nexus AI\'s product.'
    },
    {
      studentIndex: 0,
      internshipIndex: 10, // Full Stack Payments (FinPulse)
      status: 'Applied',
      coverNote: 'Excited about high-scale transaction systems and responsive interfaces.'
    },
    {
      studentIndex: 0,
      internshipIndex: 5, // DevOps (CloudScale)
      status: 'Applied',
      coverNote: 'I enjoy Dockerizing web services and setting up automated CI/CD.'
    },

    // Ananya Iyer (ML specialist)
    {
      studentIndex: 1,
      internshipIndex: 1, // AI Research (Nexus AI)
      status: 'Selected',
      coverNote: 'My undergraduate thesis focuses on attention mechanisms and transformer distillation.'
    },
    {
      studentIndex: 1,
      internshipIndex: 4, // NLP & Conversational AI (Nexus AI)
      status: 'Shortlisted',
      coverNote: 'Built a RAG chatbot serving 5000+ campus students.'
    },

    // Rohan Verma (DevOps specialist)
    {
      studentIndex: 2,
      internshipIndex: 5, // DevOps (CloudScale)
      status: 'Shortlisted',
      coverNote: 'Certified Kubernetes Administrator (CKA) candidate with practical AWS pipeline experience.'
    },
    {
      studentIndex: 2,
      internshipIndex: 6, // SRE (CloudScale)
      status: 'Applied',
      coverNote: 'Hands-on experience configuring Grafana dashboards and zero-downtime deployments.'
    },

    // Priya Nambiar (Frontend specialist)
    {
      studentIndex: 3,
      internshipIndex: 13, // Frontend React (HealthCore)
      status: 'Selected',
      coverNote: 'Portfolio showcases 4 modern responsive applications with 98+ Lighthouse scores.'
    },
    {
      studentIndex: 3,
      internshipIndex: 0, // Full Stack (Nexus AI)
      status: 'Shortlisted',
      coverNote: 'Strong mastery of React 18, TypeScript, and responsive styling systems.'
    },

    // Karan Patel (Java Backend specialist)
    {
      studentIndex: 4,
      internshipIndex: 9, // Fintech Backend (FinPulse)
      status: 'Selected',
      coverNote: 'Experienced in Spring Boot 3, Hibernate JPA, and PostgreSQL connection pooling.'
    },

    // Vikramaditya Rao (CV engineer)
    {
      studentIndex: 6,
      internshipIndex: 2, // Computer Vision (Nexus AI)
      status: 'Selected',
      coverNote: 'Developed real-time pedestrian detection system using OpenCV and PyTorch.'
    },

    // Meera Deshmukh (Mobile)
    {
      studentIndex: 7,
      internshipIndex: 14, // Mobile App Developer (HealthCore)
      status: 'Shortlisted',
      coverNote: 'Published React Native medical prescription tracker app on Google Play.'
    },

    // Arjun Sen (Cybersecurity)
    {
      studentIndex: 8,
      internshipIndex: 17, // SOC (CyberShield)
      status: 'Shortlisted',
      coverNote: 'Top 5% ranking on HackTheBox and TryHackMe. Passionate about blue teaming.'
    },
    {
      studentIndex: 8,
      internshipIndex: 18, // Pen Testing (CyberShield)
      status: 'Applied',
      coverNote: 'Found 3 confirmed CVE bugs in open-source educational software.'
    },

    // Tanya Malhotra (Sophomore)
    {
      studentIndex: 9,
      internshipIndex: 21, // Junior Web Development
      status: 'Applied',
      coverNote: 'Eager to contribute and learn clean coding standards under senior mentorship.'
    },

    // Kavita Reddy (Data Science)
    {
      studentIndex: 11,
      internshipIndex: 3, // Data Science & Analytics (Nexus AI)
      status: 'Shortlisted',
      coverNote: 'Created predictive customer retention models using Scikit-Learn and Pandas.'
    },

    // Gaurav Kulkarni (Node Backend)
    {
      studentIndex: 12,
      internshipIndex: 0, // Full Stack (Nexus AI)
      status: 'Applied',
      coverNote: 'Built GraphQL microservices handling 200 req/sec with MongoDB.'
    },

    // Nisha Gupta (Full Stack)
    {
      studentIndex: 13,
      internshipIndex: 0, // Full Stack (Nexus AI)
      status: 'Shortlisted',
      coverNote: 'Experienced with Next.js App Router, server actions, and relational databases.'
    }
  ];

  for (const app of applicationsToCreate) {
    const student = createdStudents[app.studentIndex];
    const internship = createdInternships[app.internshipIndex];

    const matchAssessment = MatchingService.calculateMatch(student.profile, internship);

    await Application.create({
      internship: internship._id,
      student: student.user._id,
      studentProfile: student.profile._id,
      status: app.status,
      matchScore: matchAssessment.score,
      matchBreakdown: matchAssessment,
      coverNote: app.coverNote,
      appliedAt: new Date(+new Date() - Math.floor(Math.random() * 10 * 86400000))
    });
  }

  console.log('[Seed] Bookmarking saved internships for demo student...');
  await SavedInternship.create([
    {
      student: createdStudents[0].user._id,
      internship: createdInternships[0]._id
    },
    {
      student: createdStudents[0].user._id,
      internship: createdInternships[10]._id
    },
    {
      student: createdStudents[0].user._id,
      internship: createdInternships[3]._id
    }
  ]);

  console.log('[Seed] Database seeding summary:');
  console.log(` - Admin: 1 (admin@example.com / password123)`);
  console.log(` - Companies: ${createdCompanies.length} (recruiter@example.com / password123)`);
  console.log(` - Students: ${createdStudents.length} (student@example.com / password123)`);
  console.log(` - Internships: ${createdInternships.length}`);
  console.log(` - Applications: ${applicationsToCreate.length}`);
  console.log(` - Bookmarks: 3`);
};

export default seedDatabase;
