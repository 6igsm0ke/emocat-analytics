import { changeQuery, formatQuery, parseQuery } from './studentsQuery';

const parse = (text) => parseQuery(new URLSearchParams(text));

describe('studentsQuery', () => {
  it('survives a round trip and leaves defaults out', () => {
    const text = 'q=aida&class=c-8a&level=low&sort=theta-asc&page=2';
    expect(formatQuery(parse(text))).toBe(text);
    expect(formatQuery(parse(''))).toBe('');
  });

  it('replaces nonsense typed into the address by defaults', () => {
    expect(formatQuery(parse('level=genius&sort=shoe-size&page=-3'))).toBe('');
    expect(parse('page=1.5').page).toBe(1);
  });

  it('starts from page 1 after a filter change', () => {
    expect(changeQuery(parse('page=3'), { level: 'low' })).toMatchObject({ page: 1, level: 'low' });
    expect(changeQuery(parse('page=3&level=low'), { page: 4 })).toMatchObject({ page: 4, level: 'low' });
  });
});
