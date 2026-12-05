import test from 'node:test';
import assert from 'node:assert/strict';
import { normalizeProjectData, resolveProjectCost } from './googleSheets';

test('resolveProjectCost prioritizes Cost in Rs Cr', () => {

  assert.equal(resolveProjectCost('45', '69.93', '10', '20', '30'), 45);
  assert.equal(resolveProjectCost('', '69.93', '10', '20', '30'), 69.93);
  assert.equal(resolveProjectCost('', '', '10', '20', '30'), 20);
  assert.equal(resolveProjectCost('', '', '', '', '30'), 30);
  assert.equal(resolveProjectCost('', '', '', '', ''), null);
});

test('totalProjects should include only the four official stages and ignore under-commissioned/non-stage rows', () => {
  const rows = [
    ['Assignment', 'Description', 'Plant', 'Stage', 'Cost (Rs in Cr)'],
    ['A1', 'Project 1', 'Plant A', 'Stage 2', '100'],
    ['A2', 'Project 2', 'Plant A', 'Stage 1', '50'],
    ['A3', 'Project 3', 'Plant B', 'Under Consideration', '30'],
    ['A4', 'Project 4', 'Plant C', 'Under Commissioned', '20'],
  ];

  const { stats, projects } = normalizeProjectData(rows);

  assert.equal(stats.totalProjects, 3);
  assert.equal(stats.totalActiveProjects, 3);
  assert.equal(stats.otherCount, 1);
  assert.equal(projects.length, 4);
  assert.equal(stats.plantCounts['PLANT A'], 2);
  assert.equal(stats.plantCounts['PLANT B'], 1);
  assert.equal(Object.keys(stats.plantCounts).length, 2);
});
