import React, { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { FaReact, FaHtml5, FaCss3Alt, FaServer, FaDocker, FaGitAlt, FaBrain, FaRobot, FaDatabase, FaCloud, FaCode, FaLock, FaTerminal, FaLayerGroup, FaGlobe, FaMicrochip } from 'react-icons/fa';
import { HiSparkles } from 'react-icons/hi';
import { Reveal, SectionHeading } from './Editorial';
import '../assets/Skills.css';

const skillIcons = {
  React: FaReact, TypeScript: FaCode, JavaScript: FaCode, Tailwind: FaLayerGroup,
  HTML: FaHtml5, CSS: FaCss3Alt, 'ASP.NET Core': FaServer, 'C#': FaCode,
  'REST APIs': FaGlobe, 'Entity Framework': FaDatabase, JWT: FaLock,
  'SQL Server': FaDatabase, MongoDB: FaDatabase, MySQL: FaDatabase,
  Docker: FaDocker, 'Azure DevOps': FaCloud, Git: FaGitAlt, Postman: FaTerminal,
  Swagger: FaCode, OpenAI: FaMicrochip, LangChain: FaBrain, Ollama: FaRobot,
  'Prompt Engineering': HiSparkles,
};

const Skills = () => {
  const { t } = useTranslation();
  const groups = t('skills.groups', { returnObjects: true });
  const [activeGroup, setActiveGroup] = useState(0);
  const selected = groups[activeGroup] || groups[0];
  return <section className="editorial-section p2-skills" id="skills" aria-labelledby="skills-title">
    <div className="portfolio-container">
      <SectionHeading kicker={t('skills.kicker')} title={t('skills.title')} id="skills-title" />
      <div className="toolkit-composition">
        <div className="toolkit-groups">
        {groups.map((group, index) => <Reveal as="article" className={`toolkit-group${activeGroup === index ? ' is-active' : ''}`} key={group.title} delay={index * 0.04} variant="slide">
          <div className="toolkit-group-heading"><span aria-hidden="true">{String(index + 1).padStart(2, '0')}</span><h3><button type="button" aria-pressed={activeGroup === index} onClick={() => setActiveGroup(index)}>{group.title}<span aria-hidden="true">↗</span></button></h3></div>
          <ul className="toolkit-items">{group.items.map((skill) => {
            const Icon = skillIcons[skill] || HiSparkles;
            return <li key={skill}><Icon aria-hidden="true" /><span>{skill}</span></li>;
          })}</ul>
        </Reveal>)}
        </div>
        <div className="toolkit-orbit" aria-hidden="true">
          <div className="toolkit-orbit-ring is-outer" /><div className="toolkit-orbit-ring is-inner" />
          <div className="toolkit-orbit-center"><FaCode /><strong>{selected.title}</strong><span>{String(activeGroup + 1).padStart(2, '0')} / {String(groups.length).padStart(2, '0')}</span></div>
          {selected.items.map((skill, index) => { const Icon = skillIcons[skill] || HiSparkles; return <div className="toolkit-orbit-node" key={skill} style={{ '--orbit-angle': `${index * (360 / selected.items.length)}deg` }}><span><Icon /><small data-label={skill} /></span></div>; })}
        </div>
      </div>
    </div>
  </section>;
};

export default Skills;
