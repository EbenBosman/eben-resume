import React from 'react';

import { cssVars } from '../../lib/css';
import { SkillItem } from '../../types/resume';
import { Decode } from '../hud/Motion';
import { Section } from '../hud/Section';
import { pad2 } from '../hud/SectionHead';

// Website only: "AI-Assisted Development (Claude Code, Cursor, Antigravity)" becomes four chips, so a
// long parenthetical list never wraps one chip onto two lines on phones. The PDF keeps the
// original wording from resume.json.
const toChips = (items: string[]) =>
  items.flatMap((item) => {
    const m = item.match(/^(.+?)\s*\((.+,.+)\)$/);
    return m ? [m[1], ...m[2].split(',').map((s) => s.trim())] : [item];
  });

interface SkillsProps {
  content: SkillItem[];
}

/** Skill groups as hairline-ruled columns with square mono chips. */
const Skills: React.FC<SkillsProps> = ({ content }) => {
  if (!content) return null;

  return (
    <Section
      id="skills"
      titleId="skills-title"
      eyebrow={`STACK.${pad2(content.length)}`}
      title="Skills & favourite tools"
      glow
      // z-10 + opaque background: slides over the released experience deck (CardDeck).
      className="z-10 bg-page"
    >
      <div className="grid gap-x-8 gap-y-10 sm:grid-cols-2 lg:grid-cols-3">
        {content.map((group, key) => (
          <div key={key} className="border-l border-border-strong pl-5">
            <h3 className="t-eyebrow">
              <Decode text={group.Title} />
            </h3>
            <ul className="mt-4 flex flex-wrap gap-2">
              {toChips(group.Items).map((skill, i) => (
                <li
                  key={i}
                  data-reveal
                  className="t-mono border border-border-strong bg-card px-2.5 py-1 text-sm text-fg"
                  style={cssVars({ '--i': i })}
                >
                  {skill}
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>
    </Section>
  );
};

export default Skills;
