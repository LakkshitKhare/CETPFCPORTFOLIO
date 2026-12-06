import test from 'node:test';
import assert from 'node:assert/strict';
import { normalizeProjectData, resolveProjectCost } from './googleSheets';

test('resolveProjectCost uses only Cost in Rs Cr and treats missing values as zero', () => {
  assert.equal(resolveProjectCost('45'), 45);
  assert.equal(resolveProjectCost('-'), 0);
  assert.equal(resolveProjectCost(''), 0);
  assert.equal(resolveProjectCost(undefined), 0);
});

test('stage totals sum only each project Cost in Rs Cr, with dashes as zero', () => {
  const rows = [
    [
      'Assignment',
      'Description',
      'Plant',
      'Stage',
      'Indicative Cost (Rs in Cr)',
      'Latest Capital Cost (Rs in Cr)',
      'Stage I Cost (Rs in Cr)',
      'Stage II Cost (Rs in Cr)',
      'Cost (Rs in Cr)',
    ],
    ['A1', 'Project 1', 'Plant A', 'Stage 2', '10', '20', '30', '40', '100'],
    ['A2', 'Project 2', 'Plant A', 'Stage 1', '10', '50', '30', '40', '-'],
    ['A3', 'Project 3', 'Plant B', 'Under Consideration', '10', '40', '30', '20', '30'],
    ['A4', 'Project 4', 'Plant C', 'Under Formulation', '10', '25', '30', '20', '20'],
    ['A5', 'Other project', 'Plant D', 'Under Commissioned', '10', '300', '30', '20', '200'],
  ];

  const { stats, projects } = normalizeProjectData(rows);

  assert.equal(stats.stage2CostCr, 100);
  assert.equal(stats.stage1CostCr, 0);
  assert.equal(stats.underConsiderationCostCr, 30);
  assert.equal(stats.underFormulationCostCr, 20);
  assert.equal(stats.totalActiveCostCr, 150);
  assert.equal(stats.totalEstimatedCostCr, 350);
  assert.equal(projects[1].costNum, 0);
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
