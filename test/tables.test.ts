import { randomUUID } from 'node:crypto';
import { expect, test } from 'vitest';
import { makeTestDatabase } from './database.ts';

const database = await makeTestDatabase();

test.each([
  ['a blank name', { name: '   ' }, 'pet_name_check'],
  ['a name over 40 letters', { name: 'a'.repeat(41) }, 'pet_name_check'],
  ['a kind we do not know', { kind: 'dragon' }, 'pet_kind_check'],
  ['a birth day without a month', { birth_day: 5 }, 'pet_check'],
  ['a home that does not exist', { home_id: randomUUID() }, 'pet_home_id_fkey'],
])('refuses a pet with %s', async (_reason, change, brokenRule) => {
  const homeId = await addHome();

  await expect(addPet(homeId, change)).rejects.toThrow(brokenRule);
});

test.each([
  ['weekdays but no days', { repeat_type: 'weekdays' }, 'weekdays_fit'],
  ['an interval but no length', { repeat_type: 'interval' }, 'interval_fits'],
  ['a date when it is not a one-off', { once_on: '2026-12-29' }, 'once_fits'],
  ['two kinds of time', { at_time: '08:00', part_of_day: 'morning' }, 'one_kind_of_time'],
  ['a gap but no plan to follow', { offset_minutes: 30 }, 'link_fits'],
])('refuses a care plan with %s', async (_reason, change, brokenRule) => {
  const homeId = await addHome();

  await expect(addCarePlan(homeId, change)).rejects.toThrow(brokenRule);
});

test("refuses to put another home's pet on a care plan", async () => {
  const homeId = await addHome();
  const carePlanId = await addCarePlan(homeId);
  const otherPetId = await addPet(await addHome());

  const linking = linkPet(homeId, carePlanId, otherPetId);

  await expect(linking).rejects.toThrow('care_plan_pet_home_id_pet_id_fkey');
});

test('allows one care log a day, and another once the first is undone', async () => {
  const homeId = await addHome();
  const carePlanId = await addCarePlan(homeId);
  const petId = await addPet(homeId);
  await linkPet(homeId, carePlanId, petId);

  const firstLogId = await addCareLog(homeId, carePlanId, petId);
  await expect(addCareLog(homeId, carePlanId, petId)).rejects.toThrow('one_log_a_day');

  await database.query('update care_log set deleted_at = now() where id = $1', [firstLogId]);
  await expect(addCareLog(homeId, carePlanId, petId)).resolves.toBeDefined();
});

test('refuses the same idempotency key twice from one person', async () => {
  const personId = randomUUID();
  const savedKey = { person_id: personId, key: randomUUID(), request_hash: 'first' };
  await insert('person', { id: personId, firebase_uid: randomUUID() });
  await insert('idempotency_key', savedKey);

  await expect(insert('idempotency_key', savedKey)).rejects.toThrow('idempotency_key_pkey');
});

async function addHome() {
  const id = randomUUID();
  await insert('home', { id });
  return id;
}

async function addPet(homeId: string, change = {}) {
  const id = randomUUID();
  const pet = { id, home_id: homeId, kind: 'cat', name: 'Georgie', look: 'georgie' };
  await insert('pet', { ...pet, ...change });
  return id;
}

async function addCarePlan(homeId: string, change = {}) {
  const id = randomUUID();
  const carePlan = { id, home_id: homeId, kind: 'food', name: 'Breakfast', repeat_type: 'daily' };
  await insert('care_plan', { ...carePlan, ...change });
  return id;
}

async function linkPet(homeId: string, carePlanId: string, petId: string) {
  await insert('care_plan_pet', { home_id: homeId, care_plan_id: carePlanId, pet_id: petId });
}

async function addCareLog(homeId: string, carePlanId: string, petId: string) {
  const id = randomUUID();
  await insert('care_log', {
    id,
    home_id: homeId,
    care_plan_id: carePlanId,
    pet_id: petId,
    care_day: '2026-12-29',
    status: 'done',
    source: 'tap',
    done_at: '2026-12-29T08:00:00Z',
    plan_name: 'Breakfast',
    tap_id: randomUUID(),
  });
  return id;
}

async function insert(table: string, row: Record<string, unknown>) {
  const columns = Object.keys(row);
  const placeholders = columns.map((_column, index) => `$${String(index + 1)}`);

  await database.query(
    `insert into ${table} (${columns.join(', ')}) values (${placeholders.join(', ')})`,
    Object.values(row),
  );
}
