
import { motion } from "framer-motion";
import {
  Code2,
  Server,
  Database,
  Workflow,
  Wrench,
  Clock3,
  Globe,
  Bot,
  FileSpreadsheet,
  ArrowDown,
} from "lucide-react";
import "./Skills.css";

const skillGroups = [
  {
    number: "01",
    title: "AI & Automation",
    subtitle: "Intelligent workflows & AI-powered solutions",
    icon: Workflow,
    skills: ["n8n", "Gemini AI", "AI Agents", "RAG"],
    className: "skill-ai",
  },
  {
    number: "02",
    title: "Frontend Development",
    subtitle: "Modern user interfaces",
    icon: Code2,
    skills: ["React.js", "JavaScript", "HTML5", "CSS3", "Tailwind CSS"],
    className: "skill-frontend",
  },
  {
    number: "03",
    title: "Backend Development",
    subtitle: "Server-side applications & APIs",
    icon: Server,
    skills: ["Python", "Django", "REST API", "Django REST Framework"],
    className: "skill-backend",
  },
  {
    number: "04",
    title: "Databases",
    subtitle: "Data storage & management",
    icon: Database,
    skills: ["MySQL", "SQLite", "PostgreSQL", "Supabase"],
    className: "skill-database",
  },
  {
    number: "05",
    title: "Development Tools",
    subtitle: "Tools & integrations",
    icon: Wrench,
    skills: ["Git", "GitHub", "VS Code", "API Integration"],
    className: "skill-tools",
  },
];

const workflowSteps = [
  { label: "Schedule Trigger", icon: Clock3 },
  { label: "Job Sources", icon: Globe },
  { label: "Gemini AI Agent", icon: Bot },
  { label: "Google Sheets", icon: FileSpreadsheet },
];

function WorkflowPreview() {
  return (
    <div className="ai-workflow-preview">
      <div className="ai-workflow-heading">
        <span className="ai-live-dot" />
        <span>JOB MATCHING WORKFLOW</span>
        <span className="ai-flow-label">n8n FLOW</span>
      </div>

      <div className="ai-workflow-steps">
        {workflowSteps.map((step, index) => {
          const StepIcon = step.icon;

          return (
            <div className="ai-workflow-step-wrap" key={step.label}>
              <motion.div
                className="ai-workflow-step"
                initial={{ opacity: 0.5, x: -5 }}
                whileInView={{ opacity: 1, x: 0 }}
                viewport={{ once: true }}
                transition={{ delay: index * 0.2, duration: 0.4 }}
              >
                <span className="ai-step-icon">
                  <StepIcon size={15} />
                </span>

                <span className="ai-step-name">{step.label}</span>

                <span className="ai-step-check">✓</span>
              </motion.div>

              {index !== workflowSteps.length - 1 && (
                <div className="ai-workflow-connector">
                  <ArrowDown size={13} />
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}

export default function Skills() {
  return (
    <section className="skills" id="skills">
      <div className="skills-container">
        <motion.div
          className="skills-heading"
          initial={{ opacity: 0, y: 25 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6 }}
        >
          <span className="skills-eyebrow">WHAT I WORK WITH</span>
          <h2>
            My Technical <span>Skills</span>
          </h2>
          <p>
            Technologies and tools I use to build modern web applications
            and intelligent automation solutions.
          </p>
        </motion.div>

        <div className="skills-grid">
          {skillGroups.map((group, index) => {
            const Icon = group.icon;

            return (
              <motion.article
                className={`skill-card ${group.className}`}
                key={group.number}
                initial={{ opacity: 0, y: 30 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.5, delay: index * 0.08 }}
              >
                <div className="skill-card-top">
  <span className="skill-icon">
    <Icon size={22} />
  </span>

  <h3>{group.title}</h3>
</div>



                <p className="skill-subtitle">{group.subtitle}</p>

                {group.className === "skill-ai" && <WorkflowPreview />}

                <div className="skill-tags">
                  {group.skills.map((skill) => (
                    <span className="skill-tag" key={skill}>
                      {skill}
                    </span>
                  ))}
                </div>
              </motion.article>
            );
          })}
        </div>
      </div>
    </section>
  );
}
