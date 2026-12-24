import { SkillItem, RoleTrack, PersonalizedRoadmap, RoadmapPhase, RoadmapMilestone } from '../types';

export function generatePersonalizedRoadmap(
  role: RoleTrack,
  skills: SkillItem[]
): PersonalizedRoadmap {
  const criticalSkills = skills
    .filter((s) => s.marketDemand - s.personalProficiency >= 30)
    .sort((a, b) => (b.marketDemand - b.personalProficiency) - (a.marketDemand - a.personalProficiency));

  const moderateSkills = skills
    .filter((s) => {
      const delta = s.marketDemand - s.personalProficiency;
      return delta > 0 && delta < 30;
    })
    .sort((a, b) => b.marketDemand - a.marketDemand);

  const targetSkills = criticalSkills.length > 0 ? criticalSkills : skills.slice(0, 3);

  // Phase 1: Foundational Core Deficits (Weeks 1 to 4)
  const phase1Milestones: RoadmapMilestone[] = targetSkills.slice(0, 3).map((skill, idx) => ({
    id: `m1_${skill.id}_${idx}`,
    title: `Core Mastery: ${skill.name}`,
    skillId: skill.id,
    skillName: skill.name,
    deliverable: `Implement practical benchmark module eliminating baseline ${skill.name} deficit.`,
    estimatedHours: 16,
    resources: skill.resources,
    isCompleted: false,
  }));

  const phase1: RoadmapPhase = {
    phaseIndex: 1,
    title: 'High-Urgency Competency Deficit Remediation',
    durationWeeks: 'Weeks 1–4',
    focus: 'Direct immersion into foundational frameworks and primary demand bottlenecks.',
    milestones: phase1Milestones,
    capstoneProject: {
      title: `${role.title} Functional MVP`,
      description: `Construct a standalone end-to-end service demonstrating the critical skills identified in this assessment.`,
      architectureOverview: 'Clean monolithic or dual-service architecture with strict schema validation and automated test suites.',
      keyDeliverables: [
        'End-to-end operational code repository with comprehensive README',
        'Unit test coverage >= 80% on core business logic',
        'Demonstrable integration tests validating external data contracts'
      ],
    },
  };

  // Phase 2: System Integration & Moderate Gaps (Weeks 5 to 8)
  const secondarySkills = moderateSkills.length > 0 ? moderateSkills : skills.slice(2, 5);
  const phase2Milestones: RoadmapMilestone[] = secondarySkills.slice(0, 3).map((skill, idx) => ({
    id: `m2_${skill.id}_${idx}`,
    title: `Integration & Scaling: ${skill.name}`,
    skillId: skill.id,
    skillName: skill.name,
    deliverable: `Production configuration and performance benchmarking for ${skill.name}.`,
    estimatedHours: 20,
    resources: skill.resources,
    isCompleted: false,
  }));

  const phase2: RoadmapPhase = {
    phaseIndex: 2,
    title: 'Systems Engineering & Resilience Architecture',
    durationWeeks: 'Weeks 5–8',
    focus: 'Cross-functional integration, error handling budgets, and distributed state management.',
    milestones: phase2Milestones,
    capstoneProject: {
      title: `Fault-Tolerant ${role.category} Distributed Pipeline`,
      description: `Integrate caching, continuous observability, and asynchronous event streams to handle simulated peak enterprise load.`,
      architectureOverview: 'Multi-container orchestration with health-checks, graceful shutdowns, and metrics export.',
      keyDeliverables: [
        'Automated CI/CD pipeline triggering static analysis and container image building',
        'Structured logging and OpenTelemetry trace spans exported to dashboard',
        'Stress test report verifying throughput under simulated network latency'
      ],
    },
  };

  // Phase 3: Production Readiness & Portfolio Verification (Weeks 9 to 12)
  const phase3Milestones: RoadmapMilestone[] = [
    {
      id: `m3_audit_${role.id}`,
      title: 'Production Readiness Review & Security Hardening',
      skillId: 'security-audit',
      skillName: 'Enterprise Governance',
      deliverable: 'Conduct security vulnerability scan (SAST/DAST) and optimize runtime resource consumption.',
      estimatedHours: 18,
      resources: [
        { type: 'documentation', title: 'OWASP Application Security Verification Standard', provider: 'OWASP', url: 'https://owasp.org' }
      ],
      isCompleted: false,
    },
    {
      id: `m3_capstone_${role.id}`,
      title: 'End-to-End Enterprise Portfolio Capstone Deployment',
      skillId: 'capstone',
      skillName: 'System Architecture',
      deliverable: 'Deploy live reference implementation with public URL, technical documentation, and architecture diagrams.',
      estimatedHours: 24,
      resources: [
        { type: 'documentation', title: 'Production Engineering Case Studies', provider: 'Tech Platform Guides', url: 'https://github.com' }
      ],
      isCompleted: false,
    }
  ];

  const phase3: RoadmapPhase = {
    phaseIndex: 3,
    title: 'Enterprise Hardening & Portfolio Artifact Release',
    durationWeeks: 'Weeks 9–12',
    focus: 'Auditing, latency profiling, deployment orchestration, and verifiable evidence generation.',
    milestones: phase3Milestones,
    capstoneProject: {
      title: `Production-Grade ${role.title} Portfolio System`,
      description: `A fully documented, secure, and monitored cloud deployment ready for executive technical review.`,
      architectureOverview: 'Zero-trust network configuration with automated scaling, database replication, and audit logging.',
      keyDeliverables: [
        'Publicly accessible live deployment URL with uptime monitoring',
        'Architecture Decision Records (ADRs) explaining trade-offs',
        'Recorded 5-minute technical walkthrough demonstrating failure recovery'
      ],
    },
  };

  const totalDemand = skills.reduce((acc, s) => acc + s.marketDemand, 0) || 1;
  const totalUser = skills.reduce((acc, s) => acc + Math.min(s.personalProficiency, s.marketDemand), 0);
  const readiness = Math.round((totalUser / totalDemand) * 100);

  return {
    id: `roadmap_${role.id}_${Date.now()}`,
    roleId: role.id,
    roleTitle: role.title,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
    summary: `Tailored curriculum targeting ${criticalSkills.length} critical and ${moderateSkills.length} moderate competency deficits in ${role.title}.`,
    readinessBefore: readiness,
    estimatedTotalWeeks: 12,
    phases: [phase1, phase2, phase3],
    completedMilestoneIds: [],
  };
}
