/**
 * Agent skills (skills/<feature>/SKILL.md).
 *
 * A release records the SDK version in every skill through `.shiprc`. That
 * only bumps the files it lists, and only when the stamp equals the last
 * release. A skill that is unlisted or stamped with another version would keep
 * a stale version without any error, so these tests fail instead. Files are
 * read as text and never imported.
 */
import * as fs from 'fs';
import * as path from 'path';

const root = path.resolve(__dirname, '..', '..');
const read = (file: string): string =>
  fs.readFileSync(path.join(root, file), 'utf8');

// `.version` holds the last release (v6.2.1, or v6.3.0-beta.0). The .shiprc
// pattern only writes MAJOR.MINOR.PATCH, so compare without the prerelease.
const release = read('.version').trim().replace(/^v/, '').split('-')[0];

const SHIPRC_PATTERN = 'library_version: {MAJOR}.{MINOR}.{PATCH}';
const FRONTMATTER = /^---\n([\s\S]*?)\n---\n/;

const skillsDir = path.join(root, 'skills');
const skills = fs
  .readdirSync(skillsDir)
  .filter((name) => fs.statSync(path.join(skillsDir, name)).isDirectory());

const frontmatter = (skill: string): string =>
  read(`skills/${skill}/SKILL.md`).match(FRONTMATTER)?.[1] ?? '';

describe('agent skills', () => {
  it.each(skills)('%s: valid frontmatter, current version', (skill) => {
    const fm = frontmatter(skill);
    expect(fm.match(/^name: (\S+)$/m)?.[1]).toBe(skill);
    expect(fm).toMatch(/^description: \S/m);
    expect(fm.match(/^ {2}library_version: (\S+)$/m)?.[1]).toBe(release);
  });

  it('.shiprc bumps exactly the skills on disk', () => {
    const files: Record<string, string[]> = JSON.parse(read('.shiprc')).files;
    const listed = Object.keys(files)
      .filter((file) => file.startsWith('skills/'))
      .sort();
    const onDisk = skills.map((skill) => `skills/${skill}/SKILL.md`).sort();

    expect(listed).toEqual(onDisk);

    // A bare [] entry would rewrite every occurrence of the version in a skill.
    const wrongPattern = listed.filter(
      (file) => JSON.stringify(files[file]) !== JSON.stringify([SHIPRC_PATTERN])
    );
    expect(wrongPattern).toEqual([]);
  });

  it('is included in the published package', () => {
    expect(JSON.parse(read('package.json')).files).toContain('skills');
  });
});
