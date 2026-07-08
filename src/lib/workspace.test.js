import { describe, expect, it } from 'vitest';
import { interpolate, prepareUrl, prettyBody, variableMap } from './workspace.js';

describe('workspace helpers', () => {
  it('interpolates environment variables', () => expect(interpolate('{{baseUrl}}/users/{{id}}', {baseUrl:'https://x.test',id:'7'})).toBe('https://x.test/users/7'));
  it('keeps unknown variables visible', () => expect(interpolate('{{missing}}', {})).toBe('{{missing}}'));
  it('builds query parameters', () => expect(prepareUrl('https://x.test/u', [{key:'page',value:'2',enabled:true}], {})).toBe('https://x.test/u?page=2'));
  it('filters disabled variables', () => expect(variableMap({variables:[{key:'a',value:'1',enabled:true},{key:'b',value:'2',enabled:false}]})).toEqual({a:'1'}));
  it('pretty prints JSON', () => expect(prettyBody('{"a":1}','application/json')).toContain('\n'));
});
