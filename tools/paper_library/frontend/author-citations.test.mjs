import assert from 'node:assert/strict';
import {test} from 'node:test';
import {authorMentions, authorTargets} from '../../../papers/reader/author-citations.mjs';

test('individual spans in a grouped citation retain PDF string offsets', () => {
  const text = '📚 (Mende et al. 2019; He et al., 2024a; Wang & Li, 2020).';
  const expected = [
    ['Mende et al. 2019', 'author:mende:2019'],
    ['He et al., 2024a', 'author:he:2024a'],
    ['Wang & Li, 2020', 'author:wang:2020'],
  ];
  assert.deepEqual(authorMentions(text), expected.map(([span, key]) => {
    const start = text.indexOf(span);
    return {start, end: start + span.length, key};
  }));
});

test('narrative citations, single authors, and surnames with particles', () => {
  const text = 'Smith (2020) follows He et al. (2024b) and (van Marum et al. 2024; Lee, 2021).';
  assert.deepEqual(authorMentions(text).map(({start, end, key}) => [text.slice(start, end), key]), [
    ['Smith (2020)', 'author:smith:2020'],
    ['He et al. (2024b)', 'author:he:2024b'],
    ['van Marum et al. 2024', 'author:van marum:2024'],
    ['Lee, 2021', 'author:lee:2021'],
  ]);
  assert.equal(authorMentions('(Tang, Tan, and Harada 2020)')[0].key, 'author:tang:2020');
});

test('ordinary dates, identifiers, and broken citation tails do not create links', () => {
  for (const text of ['2020', '(2020)', 'In 2024 the project began.', 'Published (January 2022).',
    'ICLR 2023', 'Table (2020)', 'arXiv:2019.12345', 'Liu, and Zhang 2024)', 'Li et al., 20240']) {
    assert.deepEqual(authorMentions(text), [], text);
  }
});

test('footnote markers neither hide the first author nor join the link span', () => {
  const text = '5Micheli & Fleuret (2021) compared the models.';
  assert.deepEqual(authorMentions(text), [
    {start: 1, end: text.indexOf(' compared'), key: 'author:micheli:2021'},
  ]);
});

test('a wrapped author list points to the first author, even with a new name on line two', () => {
  const lines = [
    'References',
    'Mende, M.; Scott, M. L.; Van Doorn, J.; Grewal, D.; and',
    'Shanks, I. 2019. Service robots rising.',
    'Mukherjee, S.; Baral, M. M.; Pal, S. K.; Chittipaka, V.; Roy,',
    'R.; and Alam, K. 2022. Humanoid robot in healthcare.',
    'Cheng, X.; Ji, Y.; Chen, J.; Yang, R.; Yang, G.; and Wang, X.',
    '2024. Expressive whole-body control.',
  ];
  assert.deepEqual(authorTargets(lines), [
    {index: 1, key: 'author:mende:2019'},
    {index: 3, key: 'author:mukherjee:2022'},
    {index: 5, key: 'author:cheng:2024'},
  ]);
});

test('different references with the same key stay visible to ambiguity checks', () => {
  assert.deepEqual(authorTargets([
    'Missing, A. No date.',
    'Gu, X.; Lee, Y. 2024. First paper.',
    'Gu, Z. (2024). Second paper.',
    'Tom Brown, Benjamin Mann, Nick Ryder, et al. Language models',
    'are few-shot learners, 2020.',
    'He, T.; Zhao, Q. 2024a. Simulation.',
    'He, T.; Zhao, Q. 2024b. Deployment.',
  ]), [
    {index: 1, key: 'author:gu:2024'},
    {index: 2, key: 'author:gu:2024'},
    {index: 3, key: 'author:brown:2020'},
    {index: 5, key: 'author:he:2024a'},
    {index: 6, key: 'author:he:2024b'},
  ]);
});
