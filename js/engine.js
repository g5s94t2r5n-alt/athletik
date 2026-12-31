// Plan-Generator & Progression nach REGELWERK.md – funktioniert komplett offline.
import { EXERCISES, EX, MUSCLES, ACT, INTENSITY, available } from './exercises.js';
import { todayISO, daysBetween, uid } from './store.js';
import { goalOf, rotationFor, daysToRace, matchInfo, levelOf, weightStatus } from './goals.js';

// ---------- Vorlagen (Split) ----------
export const TEMPLATES = {
  UK_A: {
    name: 'Unterkörper – Kniebeuge & Sprungkraft', focus: 'lower', cond: 'short',
    slots: [
      { slot: 'power_lower', sets: 4, prio: 1, prefer: ['box_jump', 'cmj', 'split_jump', 'db_jump_squat'] },
      { slot: 'squat', sets: 3, main: true, prio: 1, prefer: ['back_squat', 'box_squat', 'hack_squat', 'front_squat', 'leg_press', 'goblet_squat', 'kb_goblet_squat', 'heel_goblet_squat', 'tempo_squat_bw', 'pistol_box', 'band_squat'] },
      { slot: 'hinge', sets: 3, prio: 1, prefer: ['rdl', 'db_rdl', 'back_extension', 'cable_pull_through', 'db_hip_thrust', 'kb_deadlift', 'kb_rdl', 'sl_rdl_bw', 'sl_hip_thrust', 'band_good_morning'] },
      { slot: 'knee_flexion', sets: 3, prio: 2, prefer: ['seated_leg_curl', 'lying_leg_curl', 'nordic_curl', 'cable_leg_curl', 'slider_curl', 'db_leg_curl', 'band_leg_curl'] },
      { slot: 'quad_iso', sets: 2, prio: 3, prefer: ['leg_extension', 'spanish_squat', 'sissy_squat', 'reverse_nordic', 'band_leg_extension'] },
      { slot: 'calf', sets: 4, prio: 2, prefer: ['standing_calf', 'db_calf', 'seated_calf', 'seated_db_calf', 'bw_calf', 'bent_knee_calf'] },
      { slot: 'core', sets: 3, prio: 3, prefer: ['hanging_leg_raise', 'cable_crunch', 'dead_bug', 'hollow_hold', 'reverse_crunch', 'ab_rollout_bw', 'plank'] },
    ],
  },
  OK_A: {
    name: 'Oberkörper – Drücken & Wurfkraft', focus: 'upper', cond: null,
    slots: [
      { slot: 'power_upper', sets: 3, prio: 2, prefer: ['mb_chest_pass', 'plyo_pushup', 'db_push_press', 'kb_push_press', 'band_punch', 'band_rotation_explosive'] },
      { slot: 'hpush', sets: 4, main: true, prio: 1, prefer: ['bench_press', 'db_bench', 'db_floor_press', 'kb_floor_press', 'chest_press', 'machine_incline_press', 'dips', 'band_pushup', 'pushup', 'decline_pushup', 'band_chest_press'] },
      { slot: 'vpull', sets: 3, prio: 1, prefer: ['pullup', 'lat_pulldown', 'neutral_pulldown', 'band_pulldown', 'db_pullover', 'towel_row_door', 'band_pullup', 'neg_pullup'] },
      { slot: 'vpush', sets: 3, prio: 2, prefer: ['db_shoulder_press', 'ohp', 'machine_shoulder', 'db_shoulder_press_st', 'arnold_press', 'kb_press', 'pike_pushup', 'band_ohp', 'wall_hspu'] },
      { slot: 'hpull', sets: 3, prio: 1, prefer: ['cable_row', 'sa_cable_row', 'cs_db_row', 'machine_row', 'bb_row', 'tbar_row', 'one_arm_row', 'db_row_bent', 'kb_row', 'inverted_row', 'band_row', 'table_row'] },
      { slot: 'side_delt', sets: 3, prio: 2, prefer: ['cable_lateral', 'lateral_raise', 'lean_away_lateral', 'machine_lateral', 'band_lateral', 'ytw_bw'] },
      { slot: 'triceps', sets: 2, prio: 2, prefer: ['oh_cable_ext', 'db_oh_ext', 'skullcrusher', 'close_grip_bench', 'band_pushdown', 'kb_oh_ext', 'diamond_pushup', 'bench_dip', 'db_kickback'] },
      { slot: 'biceps', sets: 2, prio: 2, prefer: ['incline_curl', 'bayesian_curl', 'cable_curl', 'bb_curl', 'preacher_curl', 'hammer_curl', 'concentration_curl', 'kb_curl', 'band_curl'] },
    ],
  },
  UK_B: {
    name: 'Unterkörper – Hüfte & Explosivität', focus: 'lower', cond: null,
    slots: [
      { slot: 'power_lower', sets: 4, prio: 1, prefer: ['broad_jump', 'sl_hop', 'kb_swing', 'hang_power_clean', 'lateral_bound', 'sl_lateral_hop'] },
      { slot: 'hinge', sets: 3, main: true, prio: 1, prefer: ['deadlift', 'hip_thrust', 'rdl', 'db_rdl', 'back_extension', 'cable_pull_through', 'db_hip_thrust', 'kb_deadlift', 'kb_rdl', 'glute_bridge_sl', 'sl_hip_thrust', 'band_good_morning'] },
      { slot: 'lunge', sets: 3, prio: 1, prefer: ['bss_db', 'reverse_lunge_bb', 'walking_lunge', 'split_squat_db', 'lateral_lunge', 'step_up', 'kb_reverse_lunge', 'bss_bw', 'reverse_lunge_bw', 'cossack_squat'] },
      { slot: 'quad_iso', sets: 3, prio: 2, prefer: ['leg_extension', 'spanish_squat', 'sissy_squat', 'reverse_nordic', 'band_leg_extension'] },
      { slot: 'knee_flexion', sets: 3, prio: 2, prefer: ['lying_leg_curl', 'nordic_curl', 'cable_leg_curl', 'slider_curl', 'seated_leg_curl', 'db_leg_curl', 'band_leg_curl'] },
      { slot: 'calf', sets: 4, prio: 2, prefer: ['seated_calf', 'standing_calf', 'db_calf', 'seated_db_calf', 'bw_calf', 'bent_knee_calf'] },
      { slot: 'core', sets: 3, prio: 3, prefer: ['pallof', 'turkish_getup', 'cable_woodchop', 'copenhagen', 'copenhagen_short', 'farmer_walk', 'suitcase_carry', 'band_pallof', 'band_woodchop', 'dead_bug', 'hollow_hold', 'reverse_crunch'] },
    ],
  },
  OK_B: {
    name: 'Oberkörper – Ziehen & Schulter', focus: 'upper', cond: 'short',
    slots: [
      { slot: 'power_upper', sets: 3, prio: 2, prefer: ['mb_slam', 'mb_rot_throw', 'band_punch', 'band_rotation_explosive', 'plyo_pushup'] },
      { slot: 'vpull', sets: 3, main: true, prio: 1, prefer: ['chinup', 'pullup', 'lat_pulldown', 'neutral_pulldown', 'sa_pulldown', 'band_pulldown', 'db_pullover', 'towel_row_door', 'band_pullup', 'neg_pullup'] },
      { slot: 'hpush', sets: 4, prio: 1, prefer: ['incline_db', 'incline_bench', 'db_bench', 'db_floor_press', 'kb_floor_press', 'chest_press', 'machine_incline_press', 'dips', 'pushup', 'decline_pushup', 'band_chest_press', 'band_pushup'] },
      { slot: 'hpull', sets: 3, prio: 1, prefer: ['cs_db_row', 'one_arm_row', 'bb_row', 'tbar_row', 'machine_row', 'cable_row', 'sa_cable_row', 'db_row_bent', 'kb_row', 'inverted_row', 'band_row', 'table_row'] },
      { slot: 'rear_delt', sets: 3, prio: 2, prefer: ['face_pull', 'cable_rear_fly', 'reverse_pec_deck', 'reverse_fly', 'band_face_pull', 'ytw_bw', 'reverse_snow_angel'] },
      { slot: 'chest_iso', sets: 3, prio: 2, prefer: ['cable_fly', 'low_cable_fly', 'pec_deck', 'db_fly', 'band_fly'] },
      { slot: 'biceps', sets: 3, prio: 2, prefer: ['hammer_curl', 'concentration_curl', 'cable_curl', 'bb_curl', 'preacher_curl', 'incline_curl', 'bayesian_curl', 'kb_curl', 'band_curl'] },
      { slot: 'triceps', sets: 3, prio: 2, prefer: ['pushdown', 'oh_cable_ext', 'db_oh_ext', 'skullcrusher', 'close_grip_bench', 'band_pushdown', 'kb_oh_ext', 'diamond_pushup', 'bench_dip', 'db_kickback'] },
    ],
  },
  FB_A: {
    name: 'Ganzkörper – Kniebeuge & Drücken', focus: 'full', cond: 'short',
    slots: [
      { slot: 'power_lower', sets: 3, prio: 1, prefer: ['box_jump', 'cmj', 'split_jump', 'db_jump_squat'] },
      { slot: 'squat', sets: 4, main: true, prio: 1, prefer: ['back_squat', 'box_squat', 'hack_squat', 'leg_press', 'goblet_squat', 'kb_goblet_squat', 'heel_goblet_squat', 'tempo_squat_bw', 'pistol_box', 'band_squat'] },
      { slot: 'hpush', sets: 4, main: true, prio: 1, prefer: ['bench_press', 'db_bench', 'db_floor_press', 'kb_floor_press', 'chest_press', 'machine_incline_press', 'dips', 'pushup', 'decline_pushup', 'band_chest_press'] },
      { slot: 'hpull', sets: 3, prio: 1, prefer: ['cable_row', 'sa_cable_row', 'cs_db_row', 'bb_row', 'tbar_row', 'one_arm_row', 'machine_row', 'db_row_bent', 'kb_row', 'inverted_row', 'band_row', 'table_row'] },
      { slot: 'knee_flexion', sets: 3, prio: 2, prefer: ['seated_leg_curl', 'nordic_curl', 'lying_leg_curl', 'slider_curl', 'db_leg_curl', 'band_leg_curl'] },
      { slot: 'side_delt', sets: 3, prio: 2, prefer: ['cable_lateral', 'lateral_raise', 'lean_away_lateral', 'band_lateral', 'ytw_bw'] },
      { slot: 'biceps', sets: 2, prio: 3, prefer: ['incline_curl', 'bayesian_curl', 'cable_curl', 'hammer_curl', 'concentration_curl', 'band_curl'] },
      { slot: 'core', sets: 2, prio: 3, prefer: ['hanging_leg_raise', 'cable_crunch', 'dead_bug', 'hollow_hold', 'reverse_crunch'] },
    ],
  },
  FB_B: {
    name: 'Ganzkörper – Hüfte & Ziehen', focus: 'full', cond: 'long',
    slots: [
      { slot: 'power_upper', sets: 3, prio: 2, prefer: ['mb_slam', 'mb_chest_pass', 'plyo_pushup', 'db_push_press', 'kb_push_press'] },
      { slot: 'hinge', sets: 3, main: true, prio: 1, prefer: ['deadlift', 'rdl', 'db_rdl', 'back_extension', 'cable_pull_through', 'db_hip_thrust', 'kb_deadlift', 'kb_rdl', 'sl_rdl_bw', 'sl_hip_thrust', 'band_good_morning'] },
      { slot: 'vpull', sets: 3, main: true, prio: 1, prefer: ['pullup', 'chinup', 'lat_pulldown', 'neutral_pulldown', 'band_pulldown', 'db_pullover', 'towel_row_door', 'band_pullup', 'neg_pullup'] },
      { slot: 'vpush', sets: 3, prio: 1, prefer: ['ohp', 'db_shoulder_press', 'machine_shoulder', 'db_shoulder_press_st', 'arnold_press', 'kb_press', 'pike_pushup', 'band_ohp', 'wall_hspu'] },
      { slot: 'lunge', sets: 3, prio: 2, prefer: ['bss_db', 'walking_lunge', 'split_squat_db', 'lateral_lunge', 'reverse_lunge_bb', 'step_up', 'kb_reverse_lunge', 'bss_bw', 'reverse_lunge_bw', 'cossack_squat'] },
      { slot: 'chest_iso', sets: 3, prio: 2, prefer: ['cable_fly', 'low_cable_fly', 'pec_deck', 'db_fly', 'band_fly'] },
      { slot: 'triceps', sets: 2, prio: 3, prefer: ['oh_cable_ext', 'db_oh_ext', 'pushdown', 'band_pushdown', 'kb_oh_ext', 'diamond_pushup', 'bench_dip', 'db_kickback'] },
      { slot: 'calf', sets: 3, prio: 2, prefer: ['standing_calf', 'db_calf', 'seated_db_calf', 'bw_calf', 'bent_knee_calf'] },
    ],
  },
  FB_C: {
    name: 'Ganzkörper – Beine & Oberkörper-Mix', focus: 'full', cond: null,
    slots: [
      { slot: 'power_lower', sets: 3, prio: 1, prefer: ['broad_jump', 'sl_hop', 'kb_swing', 'lateral_bound', 'sl_lateral_hop'] },
      { slot: 'squat', sets: 3, main: true, prio: 1, prefer: ['front_squat', 'leg_press', 'hack_squat', 'goblet_squat', 'kb_goblet_squat', 'heel_goblet_squat', 'tempo_squat_bw', 'pistol_box', 'band_squat'] },
      { slot: 'hpush', sets: 3, prio: 1, prefer: ['incline_db', 'incline_bench', 'chest_press', 'machine_incline_press', 'db_floor_press', 'kb_floor_press', 'pushup', 'decline_pushup', 'band_chest_press'] },
      { slot: 'vpull', sets: 3, prio: 1, prefer: ['lat_pulldown', 'neutral_pulldown', 'chinup', 'pullup', 'band_pulldown', 'db_pullover', 'towel_row_door', 'band_pullup', 'neg_pullup'] },
      { slot: 'hinge', sets: 3, prio: 2, prefer: ['hip_thrust', 'db_rdl', 'back_extension', 'cable_pull_through', 'db_hip_thrust', 'kb_deadlift', 'kb_rdl', 'glute_bridge_sl', 'sl_hip_thrust', 'band_good_morning'] },
      { slot: 'knee_flexion', sets: 2, prio: 2, prefer: ['seated_leg_curl', 'nordic_curl', 'lying_leg_curl', 'slider_curl', 'db_leg_curl', 'band_leg_curl'] },
      { slot: 'rear_delt', sets: 3, prio: 2, prefer: ['face_pull', 'cable_rear_fly', 'reverse_fly', 'band_face_pull', 'ytw_bw', 'reverse_snow_angel'] },
      { slot: 'triceps', sets: 2, prio: 3, prefer: ['skullcrusher', 'close_grip_bench', 'oh_cable_ext', 'db_oh_ext', 'diamond_pushup', 'bench_dip', 'db_kickback'] },
      { slot: 'core', sets: 2, prio: 3, prefer: ['pallof', 'turkish_getup', 'cable_woodchop', 'copenhagen', 'copenhagen_short', 'band_pallof', 'band_woodchop', 'dead_bug', 'hollow_hold', 'reverse_crunch'] },
    ],
  },
  ATH: {
    name: 'Athletik – Schnellkraft & Ausdauer', focus: 'full', cond: 'long',
    slots: [
      { slot: 'power_lower', sets: 4, prio: 1, prefer: ['broad_jump', 'sl_hop', 'box_jump', 'lateral_bound', 'sl_lateral_hop', 'cmj', 'split_jump'] },
      { slot: 'power_upper', sets: 4, prio: 1, prefer: ['mb_rot_throw', 'mb_slam', 'mb_chest_pass', 'plyo_pushup', 'band_punch', 'band_rotation_explosive'] },
      { slot: 'power_lower', sets: 3, prio: 2, prefer: ['kb_swing', 'hang_power_clean', 'db_jump_squat', 'cmj', 'split_jump'] },
      { slot: 'core', sets: 3, prio: 2, prefer: ['copenhagen', 'copenhagen_short', 'pallof', 'cable_woodchop', 'band_pallof', 'band_woodchop', 'dead_bug', 'hollow_hold', 'reverse_crunch'] },
      { slot: 'core', sets: 3, prio: 3, prefer: ['farmer_walk', 'turkish_getup', 'suitcase_carry', 'hanging_leg_raise', 'ab_rollout_bw', 'plank'] },
    ],
    longCooldown: true,
  },
  REG: {
    name: 'Regeneration – Zone 2 & Mobilität', focus: 'full', cond: 'zone2', slots: [], longCooldown: true,
  },
  RUN: { name: 'Laufeinheit', focus: 'run', cond: null, slots: [], run: true },
  HYX: { name: 'HYROX – Lauf & Stationen', focus: 'full', cond: null, slots: [], hyrox: true },
  // Sportartspezifisch (Präferenzen je Sportart kommen aus goals.js → SPORTS)
  SP_L: {
    name: 'Unterkörper Sport – Sprung, Speed & Kraft', focus: 'lower', cond: null, sport: true,
    slots: [
      { slot: 'power_lower', sets: 3, prio: 1, prefer: ['cmj', 'split_jump', 'box_jump', 'broad_jump', 'sl_hop', 'lateral_bound', 'sl_lateral_hop', 'depth_jump'] },
      { slot: 'cod', sets: 3, prio: 1, prefer: ['cod_505', 'lateral_shuffle', 'cod_45', 'reactive_agility'] },
      { slot: 'squat', sets: 3, main: true, prio: 1, prefer: ['back_squat', 'box_squat', 'front_squat', 'hack_squat', 'leg_press', 'goblet_squat', 'kb_goblet_squat', 'heel_goblet_squat', 'tempo_squat_bw', 'pistol_box', 'band_squat'] },
      { slot: 'hinge', sets: 3, prio: 1, prefer: ['rdl', 'hip_thrust', 'db_rdl', 'back_extension', 'cable_pull_through', 'db_hip_thrust', 'kb_deadlift', 'kb_rdl', 'sl_rdl_bw', 'glute_bridge_sl', 'sl_hip_thrust', 'band_good_morning'] },
      { slot: 'lunge', sets: 2, prio: 2, prefer: ['bss_db', 'reverse_lunge_bb', 'step_up', 'kb_reverse_lunge', 'walking_lunge', 'split_squat_db', 'lateral_lunge', 'bss_bw', 'reverse_lunge_bw', 'cossack_squat'] },
      { slot: 'knee_flexion', sets: 2, prio: 1, prefer: ['nordic_curl', 'lying_leg_curl', 'seated_leg_curl', 'slider_curl', 'cable_leg_curl', 'db_leg_curl', 'band_leg_curl'] },
      { slot: 'prev_lower', sets: 2, prio: 2, prefer: ['sl_landing', 'sl_balance'] },
      { slot: 'core', sets: 2, prio: 2, prefer: ['pallof', 'cable_woodchop', 'copenhagen', 'copenhagen_short', 'band_pallof', 'band_woodchop', 'dead_bug', 'hollow_hold', 'reverse_crunch'] },
      { slot: 'calf', sets: 2, prio: 3, prefer: ['standing_calf', 'db_calf', 'seated_db_calf', 'bw_calf', 'bent_knee_calf'] },
    ],
  },
  SP_U: {
    name: 'Oberkörper Sport – Wurf, Zug & Rumpf', focus: 'upper', cond: null, sport: true,
    slots: [
      { slot: 'power_upper', sets: 3, prio: 1, prefer: ['mb_rot_throw', 'mb_chest_pass', 'mb_overhead_throw', 'plyo_pushup', 'band_punch', 'band_rotation_explosive'] },
      { slot: 'hpush', sets: 3, main: true, prio: 1, prefer: ['bench_press', 'db_bench', 'db_floor_press', 'kb_floor_press', 'incline_db', 'dips', 'pushup', 'decline_pushup', 'band_chest_press', 'band_pushup'] },
      { slot: 'vpull', sets: 3, prio: 1, prefer: ['pullup', 'chinup', 'lat_pulldown', 'neutral_pulldown', 'band_pulldown', 'db_pullover', 'towel_row_door', 'band_pullup', 'neg_pullup'] },
      { slot: 'hpull', sets: 3, prio: 1, prefer: ['cs_db_row', 'one_arm_row', 'cable_row', 'sa_cable_row', 'bb_row', 'tbar_row', 'db_row_bent', 'kb_row', 'inverted_row', 'band_row', 'table_row'] },
      { slot: 'vpush', sets: 2, prio: 2, prefer: ['db_shoulder_press_st', 'landmine_press', 'arnold_press', 'kb_press', 'db_shoulder_press', 'ohp', 'pike_pushup', 'band_ohp', 'wall_hspu'] },
      { slot: 'prev_shoulder', sets: 2, prio: 2, prefer: ['ext_rotation_cable', 'ext_rotation_band', 'ext_rotation_db', 'band_ir', 'full_can', 'prone_er'] },
      { slot: 'core', sets: 3, prio: 2, prefer: ['pallof', 'turkish_getup', 'cable_woodchop', 'band_pallof', 'band_woodchop', 'hanging_leg_raise', 'dead_bug', 'hollow_hold', 'reverse_crunch', 'farmer_walk', 'suitcase_carry'] },
      { slot: 'rear_delt', sets: 2, prio: 3, prefer: ['face_pull', 'cable_rear_fly', 'band_face_pull', 'reverse_fly', 'ytw_bw', 'reverse_snow_angel'] },
    ],
  },
  SP_C: {
    name: 'Speed & Spielausdauer – Sprints, Richtungswechsel', focus: 'lower', cond: 'rsa', condMain: true, sport: true,
    slots: [
      { slot: 'sprint_short', sets: 4, prio: 1, prefer: ['acceleration_10m', 'wall_drill', 'falling_start', 'hill_sprint', 'sled_sprint'] },
      { slot: 'cod', sets: 3, prio: 1, prefer: ['cod_505', 'lateral_shuffle', 'cod_45', 'reactive_agility'] },
      { slot: 'power_lower', sets: 3, prio: 2, prefer: ['lateral_bound', 'sl_lateral_hop', 'broad_jump', 'sl_hop', 'ankle_hops', 'cmj', 'split_jump'] },
      { slot: 'knee_flexion', sets: 2, prio: 2, prefer: ['nordic_curl', 'slider_curl', 'lying_leg_curl', 'seated_leg_curl', 'db_leg_curl', 'band_leg_curl'] },
      { slot: 'core', sets: 2, prio: 3, prefer: ['copenhagen', 'copenhagen_short', 'band_pallof', 'band_woodchop', 'pallof', 'cable_woodchop', 'dead_bug', 'hollow_hold', 'reverse_crunch'] },
    ],
  },
  PRIME: {
    name: 'Aktivierung – kurz vor dem Spiel', focus: 'lower', cond: null, light: true, sport: true,
    slots: [
      { slot: 'power_lower', sets: 2, prio: 1, prefer: ['cmj', 'split_jump', 'box_jump', 'approach_jump'] },
      { slot: 'sprint_short', sets: 3, prio: 1, prefer: ['acceleration_10m', 'wall_drill', 'falling_start', 'hill_sprint', 'sled_sprint'] },
      { slot: 'power_upper', sets: 2, prio: 2, prefer: ['mb_chest_pass', 'mb_rot_throw', 'plyo_pushup', 'band_punch', 'band_rotation_explosive'] },
      { slot: 'core', sets: 2, prio: 2, prefer: ['dead_bug', 'hollow_hold', 'reverse_crunch', 'band_pallof', 'band_woodchop', 'pallof', 'cable_woodchop', 'ab_rollout_bw', 'plank'] },
    ],
  },
};

// Varianten einer Einheit: in der Auswahl nur „Unterkörper“, „Oberkörper“, „Ganzkörper“ –
// die App wechselt die Varianten (z. B. Kniebeuge- bzw. Hüft-Schwerpunkt) selbst ab
export const TEMPLATE_GROUPS = { UK: ['UK_A', 'UK_B'], OK: ['OK_A', 'OK_B'], FB: ['FB_A', 'FB_B', 'FB_C'] };
export const groupOf = (id) => Object.keys(TEMPLATE_GROUPS).find((g) => TEMPLATE_GROUPS[g].includes(id)) || id;
// Fällige Variante: die am längsten nicht gemachte (bei Gleichstand die erste)
export function nextVariant(data, ids) {
  const last = (id) => data.sessions.filter((s) => s.template === id).map((s) => s.date).sort().pop() || '';
  return [...ids].sort((a, b) => last(a).localeCompare(last(b)))[0];
}
// Nachgetragenes Krafttraining zählt als die fällige Variante seines Körperbereichs (bevorzugt aus der eigenen
// Rotation) – so stimmen Erholung, Wochenziel und A/B-Wechsel, ohne Sonderfälle in der Empfehlung
export function loggedTemplate(data, region) {
  const skip = ['ATH', 'REG', 'PRIME', 'RUN', 'HYX', 'SP_C'];
  const own = [...new Set(rotationFor(data))].filter((id) => TEMPLATES[id] && TEMPLATES[id].focus === region && !skip.includes(id));
  return nextVariant(data, own.length ? own : TEMPLATE_GROUPS[{ lower: 'UK', upper: 'OK', full: 'FB' }[region]]);
}

export const ROTATIONS = {
  2: ['FB_A', 'FB_B'],
  3: ['FB_A', 'FB_B', 'FB_C'],
  4: ['UK_A', 'OK_A', 'UK_B', 'OK_B'],
  5: ['UK_A', 'OK_A', 'ATH', 'UK_B', 'OK_B'],
  6: ['UK_A', 'OK_A', 'UK_B', 'OK_B', 'UK_A', 'OK_B'],
};

const COND = {
  short: ['bike_sprints', 'skierg_intervals', 'sled_intervals', 'sprints', 'shuttle_runs', 'kb_emom', 'db_complex', 'bw_circuit', 'tabata_bw', 'stair_intervals'],
  long: ['interval_4x4', 'run_intervals', 'row_2k', 'kb_emom', 'db_complex', 'bw_circuit', 'stair_intervals'],
  zone2: ['zone2_cardio', 'zone2_run'],
  rsa: ['rsa_sprints', 'shuttle_runs', 'bike_sprints', 'bw_circuit'], // wiederholte Sprints (Spielausdauer)
};
const WARMUP = {
  run: ['leg_swings', 'ankle_mob', 'hip_9090', 'a_skips'],
  lower: ['leg_swings', 'hip_9090', 'ankle_mob', 'worlds_greatest', 'glute_bridge_wu', 'a_skips'],
  upper: ['cat_cow', 'thoracic_rot', 'arm_circles', 'band_pull_apart', 'worlds_greatest'],
  full: ['worlds_greatest', 'inchworm', 'hip_9090', 'thoracic_rot', 'leg_swings', 'a_skips'],
};
// ---------- Dehnungen nach dem Training ----------
// Gedehnt wird, was die Einheit belastet hat: Jeder Bereich bekommt eine Punktzahl aus den Sätzen der
// Übungen (Hauptmuskel 1 je Satz, Nebenmuskel 0,5). Die Bereiche mit den meisten Punkten werden gedehnt,
// innerhalb eines Bereichs wechselt die Übung bei jedem Mal reihum.
export const STRETCH_GROUPS = {
  hueftbeuger: ['couch_stretch', 'hip_flexor_kneel', 'standing_quad'],
  beinbeuger: ['ham_stretch', 'supine_ham', 'seated_fold'],
  gesaess: ['pigeon', 'figure4_stretch', 'knee_to_shoulder', 'hip_9090_hold'],
  adduktoren: ['adductor_stretch', 'butterfly', 'side_lunge_hold', 'deep_squat_hold'],
  waden: ['calf_stretch', 'down_dog'],
  schienbein: ['shin_stretch'],
  lat: ['lat_stretch', 'childs_pose', 'side_stretch'],
  brust: ['doorway_stretch', 'hands_behind_back'],
  schulter: ['cross_body_shoulder', 'thread_needle'],
  trizeps: ['triceps_stretch'],
  bizeps: ['biceps_wall'],
  unterarm: ['forearm_flexor_stretch'],
  nacken: ['neck_stretch'],
  rumpf: ['supine_twist', 'cobra'],
};
const MUSCLE_STRETCH = { quadrizeps: 'hueftbeuger', beinbeuger: 'beinbeuger', gesaess: 'gesaess', waden: 'waden', ruecken: 'lat', brust: 'brust', schultern: 'schulter', bizeps: 'bizeps', trizeps: 'trizeps', bauch: 'rumpf', adduktoren: 'adduktoren' };
// Übungen mit viel Greifen (Unterarm-Beuger): Ziehen, Kreuzheben mit Gewicht, Hängen, Tragen, Swings
const GRIP_IDS = ['deadlift', 'rdl', 'db_rdl', 'kb_rdl', 'deficit_deadlift', 'kb_deadlift', 'hanging_leg_raise', 'farmer_walk', 'suitcase_carry', 'kb_swing', 'hang_power_clean'];
const CARRY_IDS = ['farmer_walk', 'suitcase_carry', 'hx_farmers', 'hx_kb_carry'];
const gripLoad = (ex) => GRIP_IDS.includes(ex.id) || ex.slot === 'hpull' || (ex.slot === 'vpull' && ex.id !== 'db_pullover');
// Übungen ohne Muskelangabe (Laufen, Sprints, Cardio, HYROX): Punkte je Bereich für die ganze Übung
const RUN_LOAD = { waden: 4, hueftbeuger: 3, beinbeuger: 3, gesaess: 2, schienbein: 2 };
const SPRINT_LOAD = { beinbeuger: 3, hueftbeuger: 3, waden: 2, gesaess: 2, adduktoren: 1 };
const COD_LOAD = { adduktoren: 3, hueftbeuger: 2, gesaess: 2, waden: 2 };
const CARDIO_LOAD = { hueftbeuger: 2, gesaess: 1, beinbeuger: 1 };
const LOAD_OF = {
  zone2_run: RUN_LOAD, run_intervals: RUN_LOAD, stair_intervals: { hueftbeuger: 3, gesaess: 2, waden: 3 },
  sprints: SPRINT_LOAD, rsa_sprints: SPRINT_LOAD, shuttle_runs: COD_LOAD,
  bike_sprints: CARDIO_LOAD, interval_4x4: CARDIO_LOAD, zone2_cardio: CARDIO_LOAD, row_2k: { lat: 2, beinbeuger: 1, hueftbeuger: 1, grip: 3 },
  tabata_bw: { hueftbeuger: 1, brust: 1, gesaess: 1 }, kb_emom: { gesaess: 2, beinbeuger: 2, grip: 4 },
  db_complex: { hueftbeuger: 1, gesaess: 1, schulter: 1, lat: 1, grip: 3 }, skierg_intervals: { lat: 2, trizeps: 1, rumpf: 1, grip: 2 },
  sled_intervals: { hueftbeuger: 2, waden: 2, gesaess: 1 },
  hx_skierg: { lat: 3, trizeps: 2, rumpf: 1, grip: 2 }, hx_band_ski: { lat: 3, trizeps: 2, rumpf: 1, grip: 2 },
  hx_sled_push: { hueftbeuger: 3, waden: 2, gesaess: 2 }, hx_push_sub: { hueftbeuger: 3, waden: 2, gesaess: 2 },
  hx_sled_pull: { lat: 3, bizeps: 2, beinbeuger: 1, grip: 3 }, hx_pull_band: { lat: 3, bizeps: 2, beinbeuger: 1, grip: 3 },
  hx_bbj: { brust: 2, hueftbeuger: 2, gesaess: 2 }, hx_row: { lat: 2, beinbeuger: 2, gesaess: 1, grip: 2 }, hx_kb_swings: { gesaess: 2, beinbeuger: 2, grip: 3 },
  hx_farmers: { grip: 6, nacken: 3, rumpf: 1 }, hx_kb_carry: { grip: 6, nacken: 3, rumpf: 1 },
  hx_lunges: { hueftbeuger: 3, gesaess: 3, adduktoren: 1 }, hx_kb_lunges: { hueftbeuger: 3, gesaess: 3, adduktoren: 1 }, hx_bw_lunges: { hueftbeuger: 3, gesaess: 3, adduktoren: 1 },
  hx_wallballs: { hueftbeuger: 3, schulter: 2, gesaess: 1 }, hx_thrusters: { hueftbeuger: 3, schulter: 2, gesaess: 1 }, hx_kb_thrusters: { hueftbeuger: 3, schulter: 2, gesaess: 1 },
};
const loadOfItem = (ex) => LOAD_OF[ex.id] || (ex.slot === 'run' ? RUN_LOAD : ex.slot === 'sprint_short' ? SPRINT_LOAD : ex.slot === 'cod' ? COD_LOAD : null);

// Punkte je Dehnbereich aus den Übungen der Einheit (ohne Aufwärmen und Cool-down)
export function stretchNeeds(blocks) {
  const sc = {};
  const add = (g, v) => { if (g && v > 0) sc[g] = (sc[g] || 0) + v; };
  let carry = false;
  for (const b of blocks) {
    if (['warmup', 'cooldown'].includes(b.type)) continue;
    const f = b.type === 'stability' ? 0.5 : 1;
    for (const it of b.items) {
      const ex = EX[it.exId];
      if (!ex) continue;
      if (CARRY_IDS.includes(ex.id)) carry = true;
      const fixed = loadOfItem(ex);
      if (fixed) { Object.entries(fixed).forEach(([g, v]) => add(g, v * f)); continue; }
      const sets = (it.sets && it.sets.length) || 2;
      ex.prim.forEach((m) => add(MUSCLE_STRETCH[m], sets * f));
      ex.sec.forEach((m) => add(MUSCLE_STRETCH[m], sets * f * (ex.prim.length ? 0.5 : 0.75)));
      if (loadsMuscle(ex, 'adduktoren')) add('adduktoren', sets * f);
      else if (['squat', 'lunge'].includes(ex.slot)) add('adduktoren', sets * f * 0.5);
      if (ex.slot === 'hinge' && GRIP_IDS.includes(ex.id)) add('rumpf', sets * f * 0.5);
      if (ex.slot === 'vpush') add('nacken', sets * f * 0.5);
      if (CARRY_IDS.includes(ex.id)) add('nacken', sets * f);
      if (gripLoad(ex)) add('grip', sets * f);
    }
  }
  // Unterarm nur bei viel Greifen (ab 8 Sätzen mit Griff oder Tragen), Nacken nur bei deutlicher Last
  if ((sc.grip || 0) >= 8 || carry) sc.unterarm = Math.max(sc.grip || 0, 6) * 0.6;
  delete sc.grip;
  if ((sc.nacken || 0) < 3) delete sc.nacken;
  return sc;
}
// Allgemeine Beweglichkeit, falls die Einheit wenig belastet (z. B. Regeneration): große Bereiche, keine Arme
const GENERAL_STRETCH = ['hueftbeuger', 'beinbeuger', 'gesaess', 'lat', 'brust', 'rumpf', 'adduktoren', 'waden'];
const lastCoolUse = (data) => {
  const last = {};
  data.sessions.forEach((s, i) => (s.blocks || []).forEach((b) => { if (b.type === 'cooldown') b.items.forEach((it) => { last[it.exId] = i; }); }));
  return last;
};
// Reihenfolge der Bereiche: belastete Bereiche nach Punkten (bei Gleichstand der länger nicht gedehnte zuerst),
// danach allgemeine Bereiche (am längsten nicht gedehnt zuerst)
export function stretchOrder(data, blocks, n) {
  const sc = stretchNeeds(blocks);
  const last = lastCoolUse(data);
  const ago = (g) => Math.max(-1, ...STRETCH_GROUPS[g].map((id) => last[id] ?? -1));
  const need = Object.keys(sc).filter((g) => STRETCH_GROUPS[g] && sc[g] >= 2).sort((a, b) => sc[b] - sc[a] || ago(a) - ago(b));
  // Viel Greifen: Unterarm-Dehnung kommt sicher unter die gewählten Dehnungen
  const ua = need.indexOf('unterarm');
  if (ua >= n && n > 0) { need.splice(ua, 1); need.splice(n - 1, 0, 'unterarm'); }
  const fill = GENERAL_STRETCH.filter((g) => !need.includes(g)).sort((a, b) => ago(a) - ago(b));
  return { need, fill };
}
export function pickStretches(data, blocks, equip, n, exclude = new Set()) {
  const last = lastCoolUse(data);
  const { need, fill } = stretchOrder(data, blocks, n);
  const out = [];
  for (const g of [...need, ...fill]) {
    if (out.length >= n) break;
    const vars = STRETCH_GROUPS[g].filter((id) => EX[id] && available(EX[id], equip) && !out.includes(id) && !exclude.has(id));
    if (!vars.length) continue;
    // nächste Variante nach der zuletzt gemachten
    const prev = vars.reduce((p, id) => ((last[id] ?? -1) > (last[p] ?? -1) ? id : p), vars[0]);
    out.push((last[prev] ?? -1) < 0 ? vars[0] : vars[(vars.indexOf(prev) + 1) % vars.length]);
  }
  return out;
}

const stretchItem = (data, id) => ({ ...makeItem(data, EX[id], 0), coolAuto: true });
// Wählt die Regel-Dehnungen einer fertigen Einheit neu (gleiche Anzahl), passend zu den Übungen, die nach
// allen Anpassungen tatsächlich drin sind. Dehnungen wegen Beschwerden bleiben, gezerrte Muskeln nicht.
function refreshStretches(data, session, equip) {
  const cb = session.blocks.find((b) => b.type === 'cooldown');
  if (!cb) return session;
  const k = cb.items.filter((it) => it.coolAuto).length;
  const keep = cb.items.filter((it) => !it.coolAuto);
  const other = new Set(session.blocks.flatMap((b) => b.items.filter((it) => !it.coolAuto).map((it) => it.exId)));
  const exclude = new Set([...other, ...noStretchIds(data)]);
  cb.items = [...pickStretches(data, session.blocks, equip, k, exclude).map((id) => stretchItem(data, id)), ...keep];
  return session;
}

export const BLOCK_WEEKS = 5; // Standard: 4 Belastungswochen + 1 Deload
const LOAD_WEEKS = 4; // Deload frühestens nach 4 belasteten Wochen in Folge
const MAX_BLOCK_WEEKS = 8; // spätestens danach neuer Block (Übungswechsel) – ohne Deload, wenn die Belastung fehlte
const WEEK_MIN = 0.5; // Woche zählt als belastet ab der Hälfte der geplanten Einheiten …
const BLOCK_MIN = 0.75; // … und die 4 Wochen zusammen ab 75 %
export const DELOAD_MIN_UNITS = 3; // geplanter Deload nur ab durchschnittlich 3 Einheiten pro Woche
const addDaysISO = (iso, n) => todayISO(new Date(new Date(iso + 'T12:00:00').getTime() + n * 86400000));

// ---------- Wiedereinstieg nach Trainingspause ----------
// Letzte Kraft-Einheit ≥ 10 Tage her: Maximalkraft ist kaum weg (McMaster et al. 2013), die Gewöhnung an
// muskelschädigende Belastung lässt aber nach → die ersten 2 Kraft-Einheiten als Ganzkörper mit 2 Sätzen pro
// Übung, ca. −10 % Gewicht und 3 Wdh. Reserve. Die Pause hat schon entlastet → der Zähler für den geplanten Deload beginnt neu.
export const REENTRY_DAYS = 10;
export const REENTRY_SETS = 2;
export const isStrengthTpl = (id) => !['RUN', 'REG', 'PRIME'].includes(id);
const strengthDates = (data, date) => [...new Set(data.sessions.filter((s) => isStrengthTpl(s.template) && s.date <= date && (s.logged || doneShare(s) > 0)).map((s) => s.date))].sort();
// Tage seit der letzten Kraft-Einheit (null = noch keine)
export function strengthGap(data, date = todayISO()) {
  const d = strengthDates(data, date);
  return d.length ? daysBetween(d[d.length - 1], date) : null;
}
// Schritt des Wiedereinstiegs: 1 = nächste Kraft-Einheit ist die erste nach der Pause, 2 = die zweite, 0 = keiner
export function reentryStep(data, date = todayISO()) {
  if ((strengthGap(data, date) ?? 0) >= REENTRY_DAYS) return 1;
  const back = returnDates(data, date).pop();
  return back && data.sessions.filter((s) => isStrengthTpl(s.template) && s.date >= back && s.date <= date).length === 1 ? 2 : 0;
}
export const reentryNote = (step) => (step ? `Wiedereinstieg ${step} von 2: 2 Sätze pro Übung, ca. −10 % Gewicht, 3 Wdh. in Reserve.` : '');
// Tage der Rückkehr nach einer solchen Pause; dauert sie noch an, zählt der gefragte Tag als Rückkehr
function returnDates(data, date) {
  const d = strengthDates(data, date);
  if (d.length && d[d.length - 1] !== date) d.push(date);
  return d.filter((x, i) => i > 0 && daysBetween(d[i - 1], x) >= REENTRY_DAYS);
}

// ---------- Block / Periodisierung ----------
// Deload nach Bedarf statt starr in Woche 5 (Bell et al. 2023): Er kommt erst, wenn die letzten 4 Wochen
// wirklich belastet waren – und nur ab durchschnittlich 3 Einheiten pro Woche. Bei weniger (z. B. 2 Einheiten)
// staut sich kaum Ermüdung an; selbst bei 4 Einheiten bis zum Versagen brachte eine Deload-Woche keinen
// Vorteil (Coleman et al. 2024). Dann gibt es nur den Deload aus dem Wochen-Check bei Ermüdung. Wurde weniger trainiert (Urlaub, Krankheit, Ausfälle), war das schon Erholung –
// dann geht es normal weiter, bis 4 belastete Wochen in Folge erreicht sind. Belastung in „Einheiten“:
// Plan-Einheit = Anteil der erledigten Sätze (ohne Sätze, z. B. Lauf: 1), Deload-Einheiten 0; nachgetragene
// Trainings: hart 1, mittel 0,5 (ab 45 min 1), leicht 0. Entschieden wird zu Beginn jeder Woche.
// Beim Abschließen bleiben nur erledigte Sätze gespeichert – die geplante Satzzahl steht in it.planned.
function doneShare(s) {
  let tot = 0; let done = 0;
  for (const b of s.blocks || []) for (const it of b.items || []) {
    const sets = it.sets || [];
    tot += Math.max(Number(it.planned) || 0, sets.length);
    done += sets.filter((st) => st.done || Number(st.r) > 0).length;
  }
  return tot ? Math.min(1, done / tot) : 1;
}
const unitsOf = (s) => (s.deload ? 0 : doneShare(s));
const actUnits = (a) => (a.intensity === 'hart' ? 1 : a.intensity === 'mittel' ? (Number(a.minutes) >= 45 ? 1 : 0.5) : 0);
let blockCache = { key: '', val: null };

export function blockInfo(data, date = todayISO()) {
  const b = data.block || {};
  const start = b.start || date;
  const n0 = b.n || 0;
  const returns = returnDates(data, date);
  // Deload aus dem Wochen-Check entfällt, wenn danach ohnehin ≥ 10 Tage Krafttraining-Pause waren
  const forced = !!(data.coach && data.coach.deloadUntil && data.coach.deloadUntil >= date) && !returns.some((d) => d > data.coach.date);
  const diff = daysBetween(start, date);
  if (diff < 0) {
    // vor dem aktuellen Block (ältere Einträge): bisheriges festes 5-Wochen-Raster
    const dl = Math.max(0, daysBetween(addDaysISO(start, -n0 * BLOCK_WEEKS * 7), date));
    const week = (Math.floor(dl / 7) % BLOCK_WEEKS) + 1;
    return { week, block: Math.floor(dl / 7 / BLOCK_WEEKS), deload: week === BLOCK_WEEKS || forced, forced, deloadNext: false, loadWeeks: 0, start };
  }
  const days = Math.max(1, Number(data.profile && data.profile.days) || 4);
  const last = data.sessions[data.sessions.length - 1];
  const acts = data.activities || [];
  const key = [start, n0, date, days, data.profile && data.profile.goal, returns.join(), data.sessions.length, last ? last.id + (last.deload ? 'd' : '') : '', acts.length].join('|');
  let res = blockCache.key === key ? blockCache.val : null;
  if (!res) {
    const nW = Math.floor(diff / 7);
    // Belastung je Woche seit Blockstart (nachgetragenes Krafttraining zählt nach seiner Anstrengung)
    const load = Array(nW + 1).fill(0);
    const idx = (d) => { const x = daysBetween(start, d); return x >= 0 && x < nW * 7 ? Math.floor(x / 7) : -1; };
    for (const s of data.sessions) { const i = idx(s.date); if (i >= 0) load[i] += s.logged ? actUnits(s) : unitsOf(s); }
    for (const a of acts) { const i = idx(a.date); if (i >= 0) load[i] += actUnits(a); }
    const due = (wk, good, loads) => { const sum = loads.slice(-LOAD_WEEKS).reduce((s, x) => s + x, 0); return wk > LOAD_WEEKS && good >= LOAD_WEEKS && sum >= BLOCK_MIN * LOAD_WEEKS * days && sum >= DELOAD_MIN_UNITS * LOAD_WEEKS; };
    // Rückkehr nach ≥ 10 Tagen ohne Kraft-Einheit: Zähler auf 0, kein Deload in dieser Woche. Nicht bei Plänen mit
    // überwiegend Läufen – dort lief die Belastung in der Zeit weiter.
    const rot = rotationFor(data);
    const resets = rot.filter(isStrengthTpl).length * 2 >= rot.length ? new Set(returns.map((d) => Math.floor(daysBetween(start, d) / 7))) : new Set();
    let blk = n0; let wk = 1; let good = 0; let loads = []; let bStart = start;
    for (let i = 0; i <= nW; i++) {
      const ws = addDaysISO(start, 7 * i);
      if (resets.has(i)) { good = 0; loads = []; }
      const deload = due(wk, good, loads);
      if (!deload && wk > MAX_BLOCK_WEEKS) { blk++; wk = 1; good = 0; loads = []; bStart = ws; }
      if (i === nW) {
        // Prognose: nächste Woche Deload, wenn diese Woche wie geplant läuft
        const deloadNext = !deload && due(wk + 1, good + 1, [...loads, days]);
        res = { week: wk, block: blk, deload, deloadNext, loadWeeks: good, start: bStart, lowLoad: days < DELOAD_MIN_UNITS };
        break;
      }
      if (deload) { blk++; wk = 1; good = 0; loads = []; bStart = addDaysISO(ws, 7); continue; }
      loads.push(load[i]); good = load[i] >= WEEK_MIN * days ? good + 1 : 0; wk++;
    }
    blockCache = { key, val: res };
  }
  // block = laufende Nummer des Blocks (für den Übungswechsel je Block)
  return { ...res, deload: res.deload || forced, deloadNext: res.deloadNext && !forced, forced };
}

// ---------- Empfehlung der nächsten Einheit ----------
// Keine feste Reihenfolge: Erholung der Körperregion (≥ 48 h), Wochenvolumen-Defizite
// und A/B-Abwechslung entscheiden. Läufe und nachgetragene Beinbelastung zählen mit.
const REGION_MUSCLES = {
  lower: ['quadrizeps', 'beinbeuger', 'gesaess', 'waden'],
  upper: ['brust', 'ruecken', 'schultern', 'bizeps', 'trizeps'],
};
const REGION_NAME = { lower: 'Unterkörper', upper: 'Oberkörper' };
const dayWord = (d) => (d === 0 ? 'heute' : d === 1 ? 'gestern' : `vor ${d} Tagen`);

export function recommendTemplate(data, date = todayISO()) {
  const goal = goalOf(data);
  // Wiedereinstieg nach ≥ 10 Tagen: Ganzkörper statt geteilter Einheiten – so kommt jeder Muskel dosiert dran
  const re = reentryStep(data, date);
  const rot = rotationFor(data).map((id, i) => (re && /^(UK_|OK_|ATH$)/.test(id) ? (i % 2 ? 'FB_B' : 'FB_A') : id));
  const ids = [...new Set(rot)];
  const target = (id) => rot.filter((x) => x === id).length;
  const sessions = data.sessions.filter((s) => daysBetween(s.date, date) >= 0);
  const acts = recentActivities(data, 28, date);
  const dtr = daysToRace(data, date);
  if (dtr !== null && dtr <= 3) return { id: 'RUN', why: dtr === 0 ? 'Heute ist Wettkampf – viel Erfolg! Höchstens locker einlaufen.' : `Noch ${dtr} ${dtr === 1 ? 'Tag' : 'Tage'} bis zum Wettkampf – nur kurz locker laufen oder Pause.` };
  // Spieltag (Sportart-Ziel): MD und MD+1 Regeneration, MD-1 nur Aktivierung, MD-2 keine schweren Beine
  const mi = matchInfo(data, date);
  if (mi && (mi.toMatch === 0 || mi.sinceMatch === 0)) return { id: 'REG', why: 'Heute ist Spieltag – kein Zusatztraining. Höchstens 10 min Mobilität. Viel Erfolg!' };
  if (mi && mi.toMatch === 1) return { id: 'PRIME', why: 'Morgen ist Spiel – nur kurze Aktivierung (ca. 30 min): wenige Sprünge und Antritte, nichts Ermüdendes.' };
  if (mi && mi.sinceMatch === 1) return { id: 'REG', why: 'Gestern war Spiel – heute Regeneration: locker bewegen und Mobilität.' };
  if (!sessions.length && !acts.length && !(mi && mi.toMatch === 2)) return { id: rot[0], why: `Start deines Plans (${goal.name}).` };
  const since = (d) => (d ? daysBetween(d, date) : 99);
  const latest = (dates) => dates.filter(Boolean).sort().pop() || null;
  const lastOf = (pred) => latest(sessions.filter(pred).map((s) => s.date));
  const focusOf = (s) => TEMPLATES[s.template]?.focus;
  const hits = (s, region) => (['REG', 'PRIME'].includes(s.template) ? false : s.template === 'ATH' ? region === 'lower' : [region, 'full'].includes(focusOf(s)));
  // Bei Lauf-Zielen zählt ein Lauf nur 24 h als Beinbelastung („harte Tage hart“), sonst 48 h
  const runFocus = ids.includes('RUN') || ids.includes('HYX');
  const dayBefore = (iso) => todayISO(new Date(new Date(iso + 'T12:00:00').getTime() - 86400000));
  // Sportart-Ziel: Teamtraining und Läufe belasten die Beine nur 24 h (sonst bliebe zwischen Teamtrainings und Spiel
  // kein Tag für Beinkraft); ein Spiel zählt voll
  const shortLoad = (a) => (runFocus && a.type === 'jogging') || (goal.id === 'sport' && ['teamsport', 'jogging'].includes(a.type));
  const legLoad = acts.filter((a) => ACT[a.type]?.legs && a.intensity !== 'leicht').map((a) => (shortLoad(a) ? dayBefore(a.date) : a.date));
  const lastLower = latest([lastOf((s) => hits(s, 'lower')), ...legLoad]);
  const lastUpper = lastOf((s) => hits(s, 'upper'));
  const dRegion = { lower: since(lastLower), upper: since(lastUpper) };
  const runs = acts.filter((a) => a.type === 'jogging');
  const dRun = since(latest(runs.map((a) => a.date)));
  const vol = weeklyVolume(data, 7, date);
  const vt = volumeTargets(data);
  const deficit = (region) => (goal.volumeFocus ? REGION_MUSCLES[region].filter((m) => vol[m] < vt[m].min) : []);
  const doneWeek = (id) => (id === 'RUN'
    ? runs.filter((a) => a.runType !== 'hx_runs' && daysBetween(a.date, date) < 7).length
    : sessions.filter((s) => s.template === id && daysBetween(s.date, date) < 7).length);

  // Muskelkater (heute/gestern angegeben) und Zerrung in Woche 1: betroffene Körperregion lieber nicht
  const regionOfMuscle = (m) => (isLegMuscle(m) ? 'lower' : REGION_MUSCLES.upper.includes(m) ? 'upper' : null);
  const soreNow = soreMuscles(data, date); const strainNow = strainFocus(data, date).filter((f) => f.phase === 1).map((f) => f.muscle);
  const issue = { lower: [], upper: [] };
  [...strainNow, ...soreNow].forEach((m) => { const r = regionOfMuscle(m); if (r && !issue[r].includes(m)) issue[r].push(m); });
  const issueText = (ms) => [
    ms.some((m) => strainNow.includes(m)) ? `Zerrung (${ms.filter((m) => strainNow.includes(m)).map((m) => MUSCLE_NAME[m]).join(', ')})` : '',
    ms.some((m) => !strainNow.includes(m)) ? `Muskelkater (${ms.filter((m) => !strainNow.includes(m)).map((m) => MUSCLE_NAME[m]).join(', ')})` : '',
  ].filter(Boolean).join(' und ');

  const scored = ids.map((id) => {
    const tpl = TEMPLATES[id];
    const dTpl = since(lastOf((s) => s.template === id));
    const tgt = target(id); const done = doneWeek(id); const missing = tgt - done;
    let d = 99; let score = missing > 0 ? missing * 20 : -30 + missing * 10; const reasons = [];
    if (tpl.focus === 'lower' || tpl.focus === 'upper') {
      d = dRegion[tpl.focus];
      score += Math.min(d, 4) * 10 - (d < 2 ? 40 : 0);
      const def = deficit(tpl.focus);
      score += def.length * 3;
      const lastSame = [...sessions].reverse().find((s) => focusOf(s) === tpl.focus && !['ATH', 'REG', 'PRIME'].includes(s.template));
      if (lastSame && lastSame.template === id) score -= 8;
      reasons.push(d >= 99 ? `${REGION_NAME[tpl.focus]} noch nicht trainiert.` : `${REGION_NAME[tpl.focus]} zuletzt ${dayWord(d)} – ${d >= 2 ? 'erholt' : 'noch nicht erholt'}.`);
      // Seit ≥ 10 Tagen ohne Training (meist ausgefallene Einheiten) → diese Region zuerst nachholen
      if (d >= 10 && (sessions.length || acts.length)) { score += 20; if (d < 99) reasons.push('Wird vorgezogen.'); }
      if (def.length && d >= 2) reasons.push(`Unter Zielvolumen: ${def.slice(0, 3).map((m) => MUSCLES[m]).join(', ')}.`);
      if (lastSame && lastSame.template !== id && d >= 2) reasons.push('Abwechslung zur letzten Variante.');
    } else if (id === 'RUN') {
      score += Math.min(dRun, 3) * 8 - (dRun < 1 ? 40 : 0) - (dRegion.lower === 0 ? 15 : 0);
      const auto = autoRunType(data);
      reasons.push(dRun >= 99 ? 'Noch kein Lauf.' : `Letzter Lauf ${dayWord(dRun)}.`);
      if (missing <= 0) { score -= 10; reasons.push('Lauf-Wochenziel erreicht – heute nur locker (oder Pause).'); }
      else reasons.push(`Diese Woche ${done} von ${tgt} ${tgt === 1 ? 'Lauf' : 'Läufen'}.`);
      reasons.push(`Vorschlag: ${EX[auto.id].name}.`);
    } else if (id === 'HYX') {
      d = Math.min(dRegion.lower, dRegion.upper);
      score += Math.min(d, 4) * 10 - (d < 2 ? 40 : 0) + Math.min(dTpl, 7);
      reasons.push(dTpl >= 99 ? 'Noch keine HYROX-Einheit.' : `Letzte HYROX-Einheit ${dayWord(dTpl)}.`);
      if (d < 2) reasons.push('Muskeln noch nicht ganz erholt.');
    } else if (id === 'ATH') {
      d = Math.min(dRegion.lower, dRegion.upper);
      score += Math.min(dTpl, 7) * 5 - (dRegion.lower < 2 ? 25 : 0);
      reasons.push(dTpl >= 99 ? 'Athletik-Tag noch nicht gemacht.' : `Letzter Athletik-Tag ${dayWord(dTpl)}.`);
    } else if (id === 'REG') {
      score += Math.min(dTpl, 7) * 2;
      reasons.push('Lockere Einheit zur Erholung.');
    } else { // Ganzkörper
      d = Math.min(dRegion.lower, dRegion.upper);
      score += Math.min(d, 4) * 10 - (d < 2 ? 40 : 0) + Math.min(dTpl, 7);
      if (re) reasons.push('Wiedereinstieg nach der Pause.');
      reasons.push(d >= 99 ? 'Noch keine Krafteinheit.' : `Letzte Krafteinheit ${dayWord(d)} – ${d >= 2 ? 'erholt' : 'noch nicht erholt'}.`);
      if (tgt > 1 || ['endurance', 'marathon', 'hyrox'].includes(goal.id)) reasons.push(`Kraft diese Woche: ${sessions.filter((s) => ['FB_A', 'FB_B', 'FB_C'].includes(s.template) && daysBetween(s.date, date) < 7).length}×.`);
    }
    if (goal.key === id && missing > 0) score += 6; // Schlüsseleinheit des Ziels bei Gleichstand bevorzugen
    const hitMs = ['REG', 'PRIME'].includes(id) ? [] : id === 'RUN' ? issue.lower : ['lower', 'upper'].includes(tpl.focus) ? issue[tpl.focus] : [...issue.lower, ...issue.upper];
    if (hitMs.length) {
      score -= id === 'RUN' ? 10 : ['lower', 'upper'].includes(tpl.focus) ? 35 : 12;
      reasons.push(`${issueText(hitMs)} – ${id === 'RUN' ? 'heute nur locker' : 'heute lieber eine andere Einheit'}.`);
    }
    // 3–4 Tage vor dem Spiel ist das letzte Fenster für schwere Beine (MD-2/MD-1 gesperrt) → fällige
    // Beineinheit vorziehen, wenn sie länger her ist als die letzte Oberkörper-Einheit
    if (mi && (mi.toMatch === 3 || mi.toMatch === 4) && tpl.focus === 'lower' && missing > 0 && d >= 2 && dTpl >= dRegion.upper) {
      score += 25; reasons.push(`Letztes gutes Fenster für Beinkraft vor dem Spiel (in ${mi.toMatch} Tagen).`);
    }
    return { id, score, d, missing, why: reasons.join(' ') };
  }).sort((a, b) => b.score - a.score);

  const isHeavy = (c) => !['ATH', 'REG', 'RUN', 'PRIME'].includes(c.id);
  if (mi && mi.toMatch === 2) {
    // Zwei Tage vor dem Spiel: nichts, was die Beine ermüdet – Oberkörper oder locker
    const legs = (id) => !['REG', 'PRIME', 'RUN'].includes(id) && ['lower', 'full'].includes(TEMPLATES[id].focus);
    const ok = scored.find((c) => !legs(c.id) && c.missing > 0 && !(isHeavy(c) && c.d < 2));
    if (ok) return { ...ok, why: `In 2 Tagen ist Spiel – heute keine schweren Beine. ${ok.why}` };
    return { id: 'REG', why: 'In 2 Tagen ist Spiel – heute keine schweren Beine. Locker regenerieren oder Pause.' };
  }
  const best = scored[0];
  if (!(isHeavy(best) && best.d < 2)) return best;
  // Beste Option wäre eine nicht erholte Region → erholte, noch fehlende Einheit oder locker
  const alt = scored.find((c) => !(isHeavy(c) && c.d < 2) && c.missing > 0);
  if (alt) return alt;
  const pending = TEMPLATES[best.id].name.split(' – ')[0];
  if (ids.includes('REG') || goal.id === 'sport') return { id: 'REG', why: `${pending} steht noch aus, aber die Muskeln sind noch nicht erholt – heute locker regenerieren.` };
  return { id: 'RUN', why: `${pending} steht noch aus, aber die Muskeln sind noch nicht erholt – heute lieber locker laufen (oder Pause).` };
}

export function nextTemplate(data) {
  return recommendTemplate(data).id;
}

// ---------- Historie & Kennzahlen ----------
export function e1rm(w, r) {
  if (!w || !r) return 0;
  return w * (1 + Math.min(r, 20) / 30); // Epley
}

function bodyweightAt(data, date) {
  const bw = [...data.bodyweight].sort((a, b) => a.date.localeCompare(b.date));
  let kg = data.profile.weight;
  for (const e of bw) { if (e.date <= date) kg = e.kg; }
  return kg;
}

function loadOf(data, ex, w, date) {
  if (ex.load === 'bw') return bodyweightAt(data, date) + (Number(w) || 0);
  return Number(w) || 0;
}

// Alle Leistungen einer Übung, neueste zuerst.
export function performances(data, exId) {
  const out = [];
  for (let i = data.sessions.length - 1; i >= 0; i--) {
    const s = data.sessions[i];
    for (const b of s.blocks) {
      for (const it of b.items) {
        if (it.exId !== exId) continue;
        const sets = (it.sets || []).filter((x) => x.done && Number(x.r) > 0).map((x) => ({ w: Number(x.w) || 0, r: Number(x.r) }));
        if (sets.length) out.push({ sid: s.id, date: s.date, lo: it.lo, hi: it.hi, deload: !!s.deload || !!s.reentry || !!it.reduced, sets });
      }
    }
  }
  return out;
}

function bestE1rm(data, ex, perf) {
  return Math.max(...perf.sets.map((s) => e1rm(loadOf(data, ex, s.w, perf.date), s.r)));
}

// from = nur Leistungen ab diesem Datum zählen (z. B. seit die Übung wieder im Plan ist)
export function isStagnating(data, exId, from = '') {
  const ex = EX[exId];
  if (!ex || ex.cat !== 'strength') return false;
  const p = performances(data, exId).filter((x) => !x.deload && x.date >= from);
  if (p.length < 4) return false;
  const ref = bestE1rm(data, ex, p[3]);
  const recent = Math.max(...p.slice(0, 3).map((x) => bestE1rm(data, ex, x)));
  return recent <= ref * 1.005;
}

function roundTo(w, step) {
  if (!step) return Math.round(w * 2) / 2;
  return Math.max(0, Math.round(w / step) * step);
}

// ---------- Richtwerte (Gewichtsempfehlungen) ----------
// Geschätztes 1RM als Vielfaches des Körpergewichts für einen trainierten Mann (fortgeschritten).
// Kurzhantel/Kettlebell: pro Hand bzw. Gerät. Klimmzug/Chin-up/Dips: Gesamtlast inkl. Körpergewicht.
const STD = {
  back_squat: 1.5, front_squat: 1.2, hack_squat: 1.9, leg_press: 3.0, goblet_squat: 0.5, kb_goblet_squat: 0.45,
  deadlift: 1.9, rdl: 1.4, db_rdl: 0.55, hip_thrust: 2.0, kb_rdl: 0.45,
  bss_db: 0.35, walking_lunge: 0.35, step_up: 0.35, reverse_lunge_bb: 1.0,
  seated_leg_curl: 0.8, lying_leg_curl: 0.65, cable_leg_curl: 0.25, leg_extension: 1.0,
  standing_calf: 1.6, db_calf: 0.4, seated_calf: 1.1,
  bench_press: 1.2, incline_bench: 1.0, db_bench: 0.45, incline_db: 0.38, chest_press: 1.2, dips: 1.5,
  ohp: 0.75, db_shoulder_press: 0.32, db_shoulder_press_st: 0.28, machine_shoulder: 0.85, kb_press: 0.28,
  bb_row: 1.0, cs_db_row: 0.45, one_arm_row: 0.55, cable_row: 1.05, machine_row: 1.05,
  pullup: 1.4, chinup: 1.45, lat_pulldown: 1.0, sa_pulldown: 0.45,
  cable_fly: 0.3, db_fly: 0.22, pec_deck: 0.9, lateral_raise: 0.15, cable_lateral: 0.12, machine_lateral: 0.45,
  face_pull: 0.4, reverse_fly: 0.13, reverse_pec_deck: 0.55,
  incline_curl: 0.2, bb_curl: 0.55, cable_curl: 0.45, hammer_curl: 0.24, kb_curl: 0.22,
  oh_cable_ext: 0.45, db_oh_ext: 0.35, pushdown: 0.55, skullcrusher: 0.5, cable_crunch: 0.8, pallof: 0.25,
  ext_rotation_cable: 0.12, ext_rotation_db: 0.1, wrist_ext_ecc: 0.08,
  // Erweiterung v32
  pause_squat: 1.3, box_squat: 1.6, heel_goblet_squat: 0.45, good_morning: 0.65, deficit_deadlift: 1.75, cable_pull_through: 0.55,
  db_hip_thrust: 0.65, kb_deadlift: 0.6, split_squat_db: 0.35, lateral_lunge: 0.25, kb_reverse_lunge: 0.35,
  db_leg_curl: 0.15, seated_db_calf: 0.35, hip_abduction_machine: 0.6, cable_hip_abduction: 0.1,
  db_floor_press: 0.4, kb_floor_press: 0.3, machine_incline_press: 1.0, arnold_press: 0.28,
  db_row_bent: 0.4, kb_row: 0.45, tbar_row: 0.8, sa_cable_row: 0.5, neutral_pulldown: 1.0, db_pullover: 0.25, straight_arm_pulldown: 0.35,
  low_cable_fly: 0.2, lean_away_lateral: 0.12, cable_rear_fly: 0.08, bayesian_curl: 0.18, preacher_curl: 0.4, concentration_curl: 0.17,
  close_grip_bench: 1.05, kb_oh_ext: 0.3, db_kickback: 0.1, cable_woodchop: 0.2, full_can: 0.07, pause_bench: 1.1,
};
// Arbeitsgewicht direkt als Vielfaches des Körpergewichts (Schnellkraft & Tragen)
const WORK = {
  kb_swing: 0.27, hang_power_clean: 0.5, db_jump_squat: 0.12, db_push_press: 0.22, farmer_walk: 0.4, kb_push_press: 0.2, suitcase_carry: 0.3, turkish_getup: 0.15,
  // Medizinball: leicht genug, dass jeder Wurf maximal schnell bleibt (80 kg → Brustpass ca. 4 kg, Slam ca. 8 kg)
  mb_chest_pass: 0.05, mb_rot_throw: 0.05, mb_overhead_throw: 0.04, mb_scoop_toss: 0.06, mb_slam: 0.1,
};
const isMedball = (ex) => ex.equip.includes('medball');
const LOWER_M = ['quadrizeps', 'beinbeuger', 'gesaess', 'waden'];
const regionOfEx = (ex) => (ex.prim.some((m) => LOWER_M.includes(m)) ? 'lower' : 'upper');
const kg = (v) => String(Math.round(v * 10) / 10).replace('.', ',');

// Trainingsziel → Wdh. in Reserve: Ausdauer-Ziele etwas mehr Puffer
export const goalRir = (data) => (goalOf(data).volume < 0.8 ? 3 : 2);

let bestCache = { key: '', map: {} };
function bestE1rms(data) {
  const last = data.sessions[data.sessions.length - 1];
  const key = `${data.sessions.length}:${last ? last.id : ''}:${data.bodyweight.length}`;
  if (bestCache.key === key) return bestCache.map;
  const map = {}; const cnt = {};
  for (let i = data.sessions.length - 1; i >= 0; i--) {
    const s = data.sessions[i];
    for (const b of s.blocks) for (const it of b.items) {
      const ex = EX[it.exId];
      if (!ex || !STD[ex.id] || (cnt[ex.id] || 0) >= 3) continue;
      const sets = (it.sets || []).filter((x) => x.done && Number(x.r) > 0);
      if (!sets.length) continue;
      cnt[ex.id] = (cnt[ex.id] || 0) + 1;
      const e = Math.max(...sets.map((x) => e1rm(loadOf(data, ex, x.w, s.date), Number(x.r))));
      map[ex.id] = Math.max(map[ex.id] || 0, e);
    }
  }
  bestCache = { key, map };
  return map;
}
export function clearCaches() { bestCache = { key: '', map: {} }; blockCache = { key: '', val: null }; }

function profileFactor(data, region) {
  const level = levelOf(data.profile).factor;
  const sex = data.profile.sex === 'weiblich' ? (region === 'lower' ? 0.7 : 0.55) : 1;
  return level * sex;
}

// Persönlicher Kraftfaktor aus den letzten Leistungen (Median, bevorzugt gleiche Körperregion)
function historyFactor(data, region, bw) {
  const map = bestE1rms(data);
  const pick = (filter) => {
    const arr = Object.entries(map).filter(([id]) => filter(EX[id])).map(([id, e]) => ({ id, f: e / (STD[id] * bw) })).sort((a, b) => a.f - b.f);
    if (!arr.length) return null;
    const m = arr[Math.floor(arr.length / 2)];
    return { f: m.f, ref: EX[m.id].name };
  };
  return pick((ex) => regionOfEx(ex) === region) || pick(() => true);
}

export function estimateWeight(data, ex, lo, hi) {
  let bw = bodyweightAt(data, todayISO());
  // Referenzwerte gelten für ca. 15 % Körperfett → bei bekanntem Körperfett über die fettfreie Masse skalieren
  const bc = bodyComp(data);
  if (bc && bc.cur.fat && !bc.stale) bw = Math.min(1.1, Math.max(0.8, (1 - bc.cur.fat / 100) / 0.85)) * bw;
  const region = regionOfEx(ex);
  const hf = historyFactor(data, region, bw);
  const factor = hf ? hf.f : profileFactor(data, region);
  const basis = hf ? 'aus deinen bisherigen Leistungen' : 'aus deinem Profil';
  if (WORK[ex.id]) return { w: WORK[ex.id] * bw * factor, basis };
  if (!STD[ex.id]) return null;
  const reps = Math.round((lo + hi) / 2);
  let w = (STD[ex.id] * bw * factor) / (1 + (reps + goalRir(data)) / 30);
  if (ex.load === 'bw') w -= bw; // Zusatzgewicht
  return { w, basis };
}

// Variante mit fester Bezugsübung: ohne eigenen Verlauf vom Richtwert der Bezugsübung aus (Box Squat ca. 5 % über der Kniebeuge)
const FROM_BASE = { box_squat: ['back_squat', 1.05] };

// Doppelte Progression -> Zielgewicht + Hinweis. deload: true = −10 % (Deload), 'reentry' = −10 % vom letzten
// normalen Gewicht, ohne vorher zu steigern (Wiedereinstieg)
export function target(data, ex, lo, hi, deload) {
  if (ex.load === 'none' || (['rehab', 'prev_lower'].includes(ex.slot) && ex.load === 'bw')) return { w: null, note: '' };
  // Medizinball-Würfe hatten früher kein Gewicht → Einträge ohne kg zählen dort nicht als Verlauf
  const hist = performances(data, ex.id).filter((h) => !(ex.cat === 'power' && ex.load === 'kg') || h.sets.some((s) => s.w > 0));
  const step = ex.inc || 0;
  const base = !hist.length && FROM_BASE[ex.id];
  if (base && EX[base[0]] && performances(data, base[0]).length) {
    const bt = target(data, EX[base[0]], lo, hi, deload);
    if (Number(bt.w) > 0) return { w: Math.max(Number(bt.w) + (step || 1), roundTo(bt.w * base[1], step || 1)), note: 'Neu – etwas mehr als bei der Kniebeuge, 1. Satz prüfen.' };
  }
  if (!hist.length) {
    // Noch nie gemacht → Richtwert aus anderen Übungen bzw. Profil, passend zu Wdh.-Ziel und Trainingsziel
    const est = estimateWeight(data, ex, lo, hi);
    const dl = deload ? 0.9 : 1;
    if (ex.cat === 'power') {
      if (est && ex.load === 'kg') {
        const w = isMedball(ex) ? Math.min(12, Math.max(2, roundTo(est.w * dl, step || 1))) : roundTo(est.w * dl, step || 1);
        return { w, note: isMedball(ex) ? 'Ball so schwer, dass jeder Wurf schnell bleibt.' : '' };
      }
      return { w: ex.load === 'bw' ? 0 : null, note: '' };
    }
    if (!est) return { w: ex.load === 'bw' ? 0 : null, note: ex.load === 'bw' ? '' : `Neu – Startgewicht mit ${goalRir(data)} Wdh. Reserve wählen.` };
    if (ex.load === 'bw') {
      const add = roundTo(Math.max(0, est.w * dl), step || 2.5);
      return { w: add, note: add > 0 ? 'Neu – Gewicht geschätzt, im 1. Satz prüfen.' : est.w < -10 ? 'Bei Bedarf mit Band-Unterstützung.' : '' };
    }
    const w = Math.max(step || 1, roundTo(est.w * dl, step || 1));
    return { w, note: 'Neu – Gewicht geschätzt, im 1. Satz prüfen.' };
  }
  // Nach einem Deload vom letzten normalen Satz aus weitersteigern (nicht vom −10-%-Deload-Gewicht)
  const reentry = deload === 'reentry';
  const ref = deload && !reentry ? hist : hist.filter((h) => !h.deload);
  const histR = ref.length ? ref : hist;
  const last = histR[0];
  const topW = Math.max(...last.sets.map((s) => s.w));
  const top = last.sets.filter((s) => s.w === topW);
  const sameRange = last.lo === lo && last.hi === hi;
  let w = topW;
  let note = '';
  let delta = '';
  if (ex.cat === 'power') {
    // Schnellkraft: kein Hinweis, Gewicht bleibt
  } else if (!sameRange && ex.load === 'kg') {
    const best = bestE1rm(data, ex, last);
    w = best / (1 + (Math.round((lo + hi) / 2) + goalRir(data)) / 30);
    note = 'Neuer Wdh.-Bereich – Gewicht umgerechnet.';
  } else if (top.every((s) => s.r >= hi)) {
    if (step) { w = topW + step; delta = `+${String(step).replace('.', ',')} kg`; }
    else note = 'Ziel erreicht – schwerere Variante wählen.';
  } else if (top.some((s) => s.r < lo)) {
    const prev = histR[1];
    const prevSame = prev && prev.lo === lo && prev.hi === hi;
    const prevMiss = prevSame && prev.sets.some((s) => s.r < lo);
    const prevTop = prevSame ? Math.max(...prev.sets.map((s) => s.w)) : 0;
    if (step && prevTop > 0 && topW > prevTop * 1.1) {
      // Selbst gewählter Sprung > 10 % mit Wdh. unter dem Ziel: Mitte zwischen altem und neuem Gewicht – kleine,
      // regelmäßige Steigerungen halten das Volumen im Zielbereich
      w = Math.min(topW - step, (topW + prevTop) / 2);
      note = 'Sprung war zu groß – jetzt die Mitte.';
      delta = `−${String(roundTo(topW - roundTo(w, step), step)).replace('.', ',')} kg`;
    } else if (prevMiss && step) { w = topW * 0.95; delta = '−5 %'; }
  }
  if (reentry && ex.cat === 'strength') {
    if (sameRange || ex.load !== 'kg') w = topW; // sonst: auf den neuen Wdh.-Bereich umgerechnet
    w = roundTo(w * 0.9, step || (ex.load === 'kg' ? 1 : 0)); note = ''; delta = w < topW ? '−10 %' : '';
  } else if (deload && ex.cat === 'strength') { w = w * 0.9; note = ''; delta = '−10 %'; }
  return { w: roundTo(w, step || (ex.load === 'kg' ? 1 : 0)), note, delta };
}

export function weeklyVolume(data, days = 7, endDate = todayISO()) {
  const vol = Object.fromEntries(Object.keys(MUSCLES).map((m) => [m, 0]));
  for (const s of data.sessions) {
    const d = daysBetween(s.date, endDate);
    if (d < 0 || d >= days) continue;
    for (const b of s.blocks) for (const it of b.items) {
      const ex = EX[it.exId];
      if (!ex || ex.cat !== 'strength') continue;
      const n = (it.sets || []).filter((x) => x.done && Number(x.r) > 0).length;
      ex.prim.forEach((m) => { vol[m] += n; });
      ex.sec.forEach((m) => { vol[m] += n * 0.5; });
    }
  }
  return vol;
}

// ---------- Zielbereich Sätze pro Muskel und Woche ----------
// Richtet sich danach, wie oft der Muskel laut Wochenplan drankommt: pro Einheit bringen ca. 3–8 harte
// Sätze pro Muskel den Großteil, darüber kaum mehr (Schoenfeld et al. 2017; Pelland et al. 2024).
// 1× pro Woche: 6–8 · 2×: 10–16 · 3×+: 10–20. Bei 45-Minuten-Einheiten Untergrenze 8, Arme ab 6.
const NO_STRENGTH_TPL = ['ATH', 'REG', 'RUN', 'HYX', 'PRIME', 'SP_C'];
export function volumeTargets(data) {
  const goal = goalOf(data);
  const f = { lower: 0, upper: 0 };
  rotationFor(data).forEach((id) => {
    const t = TEMPLATES[id];
    if (!t || NO_STRENGTH_TPL.includes(id)) return;
    if (t.focus === 'lower' || t.focus === 'full') f.lower += 1;
    if (t.focus === 'upper' || t.focus === 'full') f.upper += 1;
  });
  const base = goal.minSets || 10;
  const out = {};
  Object.keys(MUSCLES).forEach((m) => {
    const freq = LOWER_M.includes(m) ? f.lower : m === 'bauch' ? Math.max(f.lower, f.upper) : f.upper;
    // Ausdauer-, Lauf-, HYROX- und Sportart-Ziele: Kraft erhalten – etwa ein Drittel des Aufbau-Volumens reicht
    // (Bickel et al. 2011); bewusst wenig, damit Laufen und Sport frisch bleiben
    if (!goal.volumeFocus) { out[m] = { freq, min: 3, max: Math.min(12, Math.max(freq, 1) * 6), keep: true }; return; }
    let min = freq <= 1 ? Math.min(base, 6) : base;
    if (data.profile.duration <= 45) min = Math.min(min, 8);
    if (['bizeps', 'trizeps'].includes(m)) min = Math.min(min, 6);
    out[m] = { freq, min, max: Math.max(min + 2, Math.min(20, Math.max(freq, 1) * 8)) };
  });
  return out;
}
export const muscleRegion = (m) => (LOWER_M.includes(m) ? 'lower' : 'upper');

// Zielbereich für die Anzeige „Wochenvolumen“ (letzte 7 Tage), angepasst an die Situation: Deload-Einheiten
// haben bewusst ca. halb so viele Sätze, im Tapering ~70 %. Bewertet werden dieselben Muskeln wie im
// Wochen-Check (bei Erhalt-Zielen zusätzlich die Waden); Bauch ohne Ziel (läuft über Rumpfübungen mit).
export function volumeTargetsNow(data, date = todayISO()) {
  const goal = goalOf(data);
  const base = volumeTargets(data);
  const last7 = data.sessions.filter((s) => { const d = daysBetween(s.date, date); return d >= 0 && d < 7 && !['RUN', 'REG', 'PRIME'].includes(s.template); });
  const notes = [];
  let factor = 1;
  const nDel = last7.filter((s) => s.deload).length;
  if (last7.length ? nDel > 0 : blockInfo(data, date).deload) {
    const share = last7.length ? nDel / last7.length : 1;
    factor *= 1 - 0.5 * share;
    notes.push(share >= 1 ? 'Deload: Ziel bewusst halbiert' : 'mit Deload-Einheiten: Ziel entsprechend niedriger');
  }
  const dtr = goal.race ? daysToRace(data, date) : null;
  if (dtr !== null && dtr <= 14) { factor *= 0.7; notes.push('Tapering: weniger Volumen'); }
  const rated = ['brust', 'ruecken', 'schultern', 'quadrizeps', 'beinbeuger', 'gesaess', 'bizeps', 'trizeps', ...(goal.volumeFocus ? [] : ['waden'])];
  const targets = {};
  Object.keys(MUSCLES).forEach((m) => {
    targets[m] = rated.includes(m) ? { min: Math.max(1, Math.round(base[m].min * factor)), max: Math.max(2, Math.round(base[m].max * factor)), freq: base[m].freq } : null;
  });
  return { targets, notes, keep: !goal.volumeFocus, sessions: last7.length };
}

// ---------- Übungsauswahl ----------
export function candidates(slot, equip, exclude = []) {
  return EXERCISES.filter((e) => e.slot === slot && available(e, equip) && !exclude.includes(e.id));
}

// Varianten derselben Übung: höchstens eine pro Einheit (z. B. Liegestütze + Enge Liegestütze)
const FAMILY = {
  pushup: 'pushup', band_pushup: 'pushup', diamond_pushup: 'pushup', plyo_pushup: 'pushup',
  inverted_row: 'bwrow', table_row: 'bwrow',
  pallof: 'pallof', band_pallof: 'pallof',
  rdl: 'rdl', db_rdl: 'rdl', kb_rdl: 'rdl', sl_rdl_bw: 'rdl',
  bss_db: 'bss', bss_bw: 'bss', split_squat_db: 'bss',
  goblet_squat: 'goblet', kb_goblet_squat: 'goblet', heel_goblet_squat: 'goblet',
  decline_pushup: 'pushup',
  back_squat: 'bsquat', pause_squat: 'bsquat', box_squat: 'bsquat', bench_press: 'bench', pause_bench: 'bench', close_grip_bench: 'bench',
  deadlift: 'deadlift', deficit_deadlift: 'deadlift', good_morning: 'gm', band_good_morning: 'gm',
  hip_thrust: 'hipthrust', db_hip_thrust: 'hipthrust', glute_bridge_sl: 'bridge', sl_hip_thrust: 'bridge',
  reverse_lunge_bb: 'revlunge', kb_reverse_lunge: 'revlunge', reverse_lunge_bw: 'revlunge',
  dips: 'dip', bench_dip: 'dip', lat_pulldown: 'pulldown', neutral_pulldown: 'pulldown',
  pullup: 'pullup', band_pullup: 'pullup', neg_pullup: 'pullup',
  copenhagen: 'copenhagen', copenhagen_short: 'copenhagen', farmer_walk: 'carry', suitcase_carry: 'carry',
  cable_woodchop: 'woodchop', band_woodchop: 'woodchop', ab_rollout_bw: 'plank', plank: 'plank',
};
const familyOf = (id) => FAMILY[id] || id;
// Schließt alle Übungen aus, deren Familie in der Einheit schon vorkommt
const familyBlocked = (used) => { const f = new Set(used.map(familyOf)); return EXERCISES.filter((e) => f.has(familyOf(e.id))).map((e) => e.id); };

// Abwechslung je Block (Muskelaufbau, Fitness, Abnehmen, Ergänzungsübungen beim Kraftaufbau):
// Ergänzungs- und Isolationsübungen wechseln mit jedem neuen 5-Wochen-Block zur nächsten der drei
// passendsten Varianten, Hauptübungen bleiben für den messbaren Kraftfortschritt gleich. Moderater,
// geplanter Wechsel trifft mehr Muskelanteile (Fonseca 2014; Kassiano 2022); ständiger Wechsel bremst
// den Kraftzuwachs. Laufziele und HYROX bleiben bei vertrauten Übungen (weniger Muskelkater vor Läufen).
const ROTATE_TOP = 3;
const ROTATE_GOALS = ['muscle', 'fitness', 'lose', 'strength'];
export const rotatesExercises = (goal) => ROTATE_GOALS.includes(goal.id) || (goal.id === 'sport' && goal.season !== 'saison');
// Kraftaufbau: stagniert eine Grundübung, kommt für den Rest des Blocks eine nahe Variante (Pause/Defizit),
// mit dem nächsten Block geht es zurück zur Grundübung
export const STRENGTH_VARIANT = { back_squat: 'pause_squat', bench_press: 'pause_bench', deadlift: 'deficit_deadlift' };

function pick(data, key, slotDef, equip, used, opts = {}) {
  const coachAvoid = (data.coach && data.coach.avoid) || [];
  // Ausgeblendete Übungen meiden (notfalls doch nehmen); bei Beschwerden belastende Übungen nie –
  // dann entfällt der Platz lieber. Keine zweite Variante einer schon gewählten Übung.
  const pain = opts.pain || [];
  const fam = familyBlocked(used);
  let pool = candidates(slotDef.slot, equip, [...fam, ...coachAvoid, ...pain, ...(opts.avoid || [])]);
  if (!pool.length) pool = candidates(slotDef.slot, equip, [...fam, ...coachAvoid, ...pain]);
  if (!pool.length) return null;
  const order = slotDef.prefer || [];
  const sorted = [...pool].sort((a, b) => {
    const ia = order.indexOf(a.id); const ib = order.indexOf(b.id);
    return (ia < 0 ? 99 : ia) - (ib < 0 ? 99 : ib);
  });
  // Präventionsübungen der Sportart (z. B. Nordic Curls, Copenhagen) bleiben – Fortschritt über Wdh./Variante
  if (slotDef.keep) return sorted[0];
  const remembered = data.slotMemory[key];
  const since = (data.slotSince || {})[key];
  const newBlock = !!remembered && !!since && opts.block != null && since.b !== opts.block;
  const inPool = (id) => pool.some((e) => e.id === id);
  // Neuer Block beim Kraftaufbau: von der Variante zurück zur Grundübung
  if (newBlock && opts.strength && slotDef.main) {
    const base = Object.keys(STRENGTH_VARIANT).find((k) => STRENGTH_VARIANT[k] === remembered);
    if (base && inPool(base)) return EX[base];
  }
  // Neuer Block: Ergänzungsübung wechselt zur nächsten der passendsten Varianten
  if (newBlock && opts.rotate && !slotDef.main && !opts.vary) {
    // je Übungsfamilie nur die beste Variante (z. B. kein Wechsel Copenhagen → Copenhagen kurz)
    const top = sorted.filter((e, i) => sorted.findIndex((x) => familyOf(x.id) === familyOf(e.id)) === i).slice(0, ROTATE_TOP);
    if (top.length > 1) return top[(top.findIndex((e) => e.id === remembered) + 1) % top.length];
  }
  const stagnating = (id) => isStagnating(data, id, (since && since.d) || '');
  if (remembered && !opts.vary && inPool(remembered) && !stagnating(remembered)) return EX[remembered];
  // Bei Stagnation oder Wunsch nach Abwechslung die nächste Variante nehmen
  if (remembered && (opts.vary || stagnating(remembered))) {
    const v = opts.strength && slotDef.main && STRENGTH_VARIANT[remembered];
    if (v && inPool(v)) return EX[v];
    const alt = sorted.find((e) => e.id !== remembered);
    if (alt) return alt;
  }
  return sorted[0];
}

export function alternatives(exId, equip, usedIds) {
  const ex = EX[exId];
  if (!ex) return [];
  const others = usedIds.filter((x) => x !== exId);
  return candidates(ex.slot, equip, [...others, ...familyBlocked(others)]).filter((e) => e.id !== exId);
}

function setsFor(slotDef, week, deload, adj) {
  let s = slotDef.sets;
  if (slotDef.main && week >= 3) s += 1;
  else if (!slotDef.main && week >= 4 && s >= 3) s += 1;
  s += adj;
  if (deload) s = Math.ceil(s / 2);
  return Math.min(6, Math.max(1, s));
}

function muscleAdjustments(data) {
  const out = {};
  const list = (data.coach && data.coach.volumeAdjust) || [];
  const vt = volumeTargets(data);
  for (const v of list) {
    const d = Number(v.delta) || 0;
    // Wochen-Änderung auf die Einheiten verteilen, die den Muskel trainieren
    if (d) out[v.muscle] = Math.sign(d) * Math.max(1, Math.round(Math.abs(d) / Math.max(1, (vt[v.muscle] || {}).freq || 2)));
  }
  return out;
}

// ---------- Bewegungstempo ----------
// Code „ablassen–Pause in der Dehnung–zurück“ in Sekunden, X = explosiv (maximal schnell gewollt).
// Wdh.-Dauern von ca. 0,5–8 s bauen ähnlich Muskeln auf (Schoenfeld 2015); maximal schnell gewollte
// konzentrische Phase bringt mehr Kraft (Pareja-Blanco 2017). Im Block: Woche 1–2 langsam ablassen +
// Pause (Technik, Spannung in der Dehnung), Woche 3–4 zügig/explosiv mit mehr Gewicht, Deload ruhig.
export function tempoFor(data, ex, lo, hi, week, deload) {
  if (!ex || ex.cat !== 'strength' || ['core', 'prev_lower', 'rehab'].includes(ex.slot)) return null;
  if (['nordic_curl', 'neg_pullup'].includes(ex.id)) return '4-0-X'; // betont langsam ablassen
  if (['pause_squat', 'pause_bench'].includes(ex.id)) return deload ? '2-0-1' : '2-2-X';
  if (ex.id === 'box_squat') return deload ? '2-0-1' : '2-1-X'; // kurz auf der Box sitzen, explosiv hoch
  if (ex.slot === 'calf') return '2-2-1'; // Pause unten nimmt den Achillessehnen-Federeffekt raus
  if (ex.slot === 'prev_shoulder') return '2-0-2';
  const g = data && data.profile ? goalOf(data) : null;
  const inSeason = !!g && g.id === 'sport' && g.season === 'saison'; // in der Saison keine betonte Exzentrik (Muskelkater)
  const iso = ISOLATION.includes(ex.slot);
  if (deload) return '2-0-1';
  if (hi <= 6 || inSeason) return week <= 2 && !inSeason && !['hinge'].includes(ex.slot) ? '2-1-X' : '2-0-X';
  if (iso) return week <= 2 ? '3-1-1' : '2-1-1';
  return week <= 2 ? '3-1-1' : '2-0-X';
}

// ---------- Pulszonen ----------
// Eingabe: Max-Puls und Ruhepuls. Mit beiden → Herzfrequenzreserve (Karvonen 1957); nur Max-Puls → Prozent
// vom Max-Puls; ohne Max-Puls wird er aus dem Alter geschätzt (208 − 0,7 × Alter, Tanaka 2001).
export const HR_ZONES = {
  recovery: { name: 'Erholung', max: [0.6, 0.7], hrr: [0.5, 0.6] },
  easy: { name: 'Locker (Zone 2)', max: [0.65, 0.75], hrr: [0.6, 0.7] },
  tempo: { name: 'Schwelle', max: [0.85, 0.9], hrr: [0.8, 0.87] },
  interval: { name: 'Intervall (VO₂max)', max: [0.9, 0.95], hrr: [0.87, 0.93] },
  short: { name: 'Kurz & schnell', max: [0.85, 0.95], hrr: [0.8, 0.93], lag: true },
};
const pnum = (v) => { const n = parseFloat(String(v ?? '').replace(',', '.')); return n > 30 && n < 230 ? n : null; };
export function hrBase(profile) {
  const age = Number(profile.age) || 30;
  const measured = pnum(profile.hrMax);
  const max = measured || Math.round(208 - 0.7 * age);
  const rest = pnum(profile.hrRest) && pnum(profile.hrRest) < max - 40 ? pnum(profile.hrRest) : null;
  return {
    method: rest ? 'hrr' : 'max', max, rest, estimated: !measured,
    name: `${rest ? 'Herzfrequenzreserve aus Max- und Ruhepuls' : 'Prozent vom Max-Puls'}${measured ? '' : ' (Max-Puls aus dem Alter geschätzt)'}`,
  };
}
export function hrRange(profile, zone) {
  const z = HR_ZONES[zone];
  if (!z) return null;
  const b = hrBase(profile);
  const calc = (f) => Math.round(b.method === 'hrr' ? b.rest + f * (b.max - b.rest) : f * b.max);
  const [lo, hi] = (b.method === 'hrr' ? z.hrr : z.max).map(calc);
  return { lo, hi, text: `${lo}–${hi}`, zone, name: z.name, lag: !!z.lag };
}
// Welche Zone gilt in welcher Phase einer Übung?
const HR_SHORT = ['run_3030', 'run_1515', 'run_rsa', 'run_shuttle', 'run_sprints', 'bike_sprints', 'sprints', 'shuttle_runs', 'rsa_sprints', 'bw_circuit', 'kb_emom', 'row_2k', 'tabata_bw', 'stair_intervals', 'db_complex', 'skierg_intervals', 'sled_intervals'];
export function hrPlan(exId) {
  if (['run_easy', 'run_long', 'zone2_cardio', 'zone2_run'].includes(exId)) return { all: 'easy' };
  if (exId === 'run_fartlek') return { all: 'easy', surge: 'tempo' };
  if (exId === 'run_tempo') return { warm: 'easy', work: 'tempo', rest: 'recovery', cool: 'recovery' };
  if (['run_4x4', 'interval_4x4', 'run_intervals', 'run_hills'].includes(exId)) return { warm: 'easy', work: 'interval', rest: 'recovery', cool: 'recovery' };
  if (HR_SHORT.includes(exId)) return { warm: 'easy', work: 'short', rest: 'recovery', cool: 'recovery' };
  return null;
}
// Kurztext für die Übungskarte
export function hrSummary(profile, exId) {
  const pl = hrPlan(exId);
  if (!pl) return '';
  const r = (z) => hrRange(profile, z);
  if (pl.all) return `${r(pl.all).text} (${r(pl.all).name})${pl.surge ? ` · Tempowechsel bis ${r(pl.surge).text}` : ''}`;
  const w = r(pl.work);
  return `Belastung ${w.text}${w.lag ? ' (Puls hinkt nach – nach Tempo laufen)' : ''} · Pause ${r(pl.rest).text}`;
}

// ---------- Intervall-Uhr ----------
// Phasen aus der Intervall-Definition einer Übung (Runden/Serien anpassbar)
export function intervalPhases(iv, rounds = iv.rounds, sets = iv.sets || 1) {
  const ph = [];
  if (iv.warm) ph.push({ kind: 'warm', label: 'Einlaufen', sec: iv.warm });
  for (let st = 1; st <= sets; st++) {
    for (let r = 1; r <= rounds; r++) {
      ph.push({ kind: 'work', label: iv.workLabel || 'Belastung', sec: iv.work, round: r, rounds, set: st, sets });
      if (r < rounds && iv.rest) ph.push({ kind: 'rest', label: 'Pause', sec: iv.rest, round: r, rounds, set: st, sets });
      if (r === rounds && st < sets) ph.push({ kind: 'rest', label: 'Serienpause', sec: iv.setRest || iv.rest || 120, round: r, rounds, set: st, sets });
    }
  }
  if (iv.cool) ph.push({ kind: 'cool', label: 'Auslaufen', sec: iv.cool });
  return ph;
}

export function tempoText(code) {
  if (!code) return '';
  if (code === '4-0-X') return 'max. langsam ablassen – zügig zurück';
  const [e, p, c] = code.split('-');
  return [`${e} s ablassen`, Number(p) ? `${p} s Pause` : '', c === 'X' ? 'explosiv zurück' : `${c} s zurück`].filter(Boolean).join(' – ');
}

export const defaultRest = (ex, main) => (ex.cat === 'power' ? 120 : ex.slot === 'squat' || ex.slot === 'hinge' || (main && ex.cat === 'strength') ? 180 : 90);

// ---------- Einheit bauen ----------
export function makeItem(data, ex, nSets, opts = {}) {
  const [dlo, dhi] = ex.reps;
  const lo = opts.lo || dlo;
  const hi = opts.hi || dhi;
  const t = target(data, ex, lo, hi, opts.reentry ? 'reentry' : opts.deload);
  let tempo = null;
  if (ex.cat === 'strength' && data && data.block) { const bi = blockInfo(data); tempo = tempoFor(data, ex, lo, hi, opts.week || bi.week, opts.deload ?? bi.deload); }
  const rest = opts.rest || defaultRest(ex, opts.main);
  const tracked = ex.cat === 'strength' || (ex.cat === 'power' && ex.load !== 'none');
  return {
    uid: uid(),
    exId: ex.id,
    lo, hi, rest,
    main: !!opts.main,
    note: [opts.note, t.note].filter(Boolean).join(' '),
    ...(t.delta ? { delta: t.delta } : {}),
    presc: ex.presc || '',
    done: false,
    ...(tempo ? { tempo } : {}),
    ...(ex.cat === 'run' ? { run: { min: '', km: '' } } : {}),
    ...(ex.cat === 'conditioning' ? { cond: { min: '', m: '' } } : {}),
    sets: tracked || ex.cat === 'power'
      ? Array.from({ length: nSets }, () => ({ tw: t.w, w: t.w ?? '', r: '', done: false }))
      : [],
  };
}

function mobilityBlock(type, focus, equip, long, short = false) {
  // Kurzeinheit (≤ 30 min): 3 Übungen zum Aufwärmen
  return WARMUP[focus].filter((id) => available(EX[id], equip)).slice(0, short ? 3 : 4);
}

const ISOLATION = ['knee_flexion', 'quad_iso', 'calf', 'hip_abd', 'chest_iso', 'side_delt', 'rear_delt', 'biceps', 'triceps', 'core', 'prev_lower', 'prev_shoulder', 'rehab'];
const COND_MIN = { short: 12, long: 25, zone2: 30, rsa: 20 };
// Finisher mit Strecke (Cardio-Gerät, Rudern, Rad, SkiErg, Lauf): Meter eintragbar
export const COND_DIST = new Set(['bike_sprints', 'interval_4x4', 'zone2_cardio', 'row_2k', 'skierg_intervals', 'zone2_run', 'run_intervals']);
const numIn = (v) => parseFloat(String(v ?? '').replace(',', '.')) || 0;
export const condLog = (it) => ({ min: numIn(it.cond?.min), m: numIn(it.cond?.m) });
const condKind = (exId) => Object.keys(COND).find((k) => COND[k].includes(exId)) || 'short';

// Minuten inkl. Pausen. Isolation mit ~1,75 min/Satz (Supersätze möglich).
export function estimateMinutes(session) {
  let m = 0;
  for (const b of session.blocks) {
    if (b.type === 'warmup') m += Math.min(7, b.items.length * 1.75);
    else if (b.type === 'cooldown') m += b.items.length * 1.5;
    else if (b.type === 'conditioning') m += b.items.reduce((s, i) => s + (i.exId.startsWith('hx_') ? 5 : COND_MIN[condKind(i.exId)]), 0);
    else if (b.type === 'run') m += b.items.reduce((s, i) => s + (RUN_MIN[i.exId] || 40), 0);
    else for (const it of b.items) {
      const ex = EX[it.exId];
      const iso = ex && ISOLATION.includes(ex.slot);
      // Supersatz: Pause des einen Muskels = Arbeit des Gegenspielers → ca. 2 min pro Satz (Isolation 1,25)
      // Turkish Get-up: 2–3 langsame Wdh. je Seite dauern ca. 3 min pro Satz
      const per = b.type === 'power' ? 2 : it.exId === 'turkish_getup' ? 3 : it.ss ? (iso ? 1.25 : 2) : it.main ? 3.5 : iso ? 1.75 : 2.75;
      m += it.sets.length * per + (ex && ISOLATION.includes(ex.slot) ? 0.5 : 1);
    }
  }
  return Math.round(m);
}

// ---------- Körperzusammensetzung (optional: Muskelmasse kg, Körperfett %) ----------
// Waagen mit Bioimpedanz schwanken von Tag zu Tag deutlich → nur Mittelwerte und Trends über ≥ 3 Wochen werten.
export function bodyCompSeries(data) {
  return [...data.bodyweight].filter((e) => e.muscle > 0 || e.fat > 0).sort((a, b) => a.date.localeCompare(b.date))
    .map((e) => ({ date: e.date, kg: e.kg, muscle: e.muscle > 0 ? e.muscle : null, fat: e.fat > 0 ? e.fat : null, fatKg: e.fat > 0 ? Math.round(e.kg * e.fat) / 100 : null }));
}

export function bodyComp(data, date = todayISO()) {
  const pts = bodyCompSeries(data).filter((e) => daysBetween(e.date, date) >= 0);
  if (!pts.length) return null;
  const last = pts[pts.length - 1];
  const mean = (arr, k) => { const v = arr.map((e) => e[k]).filter((x) => x > 0); return v.length ? v.reduce((a, b) => a + b, 0) / v.length : null; };
  const midDate = (arr) => arr[Math.floor(arr.length / 2)].date;
  const recent = pts.filter((e) => daysBetween(e.date, last.date) <= 10);
  const ref = pts.filter((e) => { const d = daysBetween(e.date, last.date); return d >= 21 && d <= 56; });
  const cur = { muscle: mean(recent, 'muscle'), fat: mean(recent, 'fat'), fatKg: mean(recent, 'fatKg') };
  const old = ref.length ? { muscle: mean(ref, 'muscle'), fat: mean(ref, 'fat'), fatKg: mean(ref, 'fatKg') } : null;
  const d = (k) => (old && cur[k] != null && old[k] != null ? Math.round((cur[k] - old[k]) * 10) / 10 : null);
  const female = data.profile.sex === 'weiblich';
  return {
    cur, old, last: last.date,
    weeks: old ? Math.round(daysBetween(midDate(ref), midDate(recent)) / 7) : null,
    dMuscle: d('muscle'), dFat: d('fat'), dFatKg: d('fatKg'),
    level: cur.fat == null ? null : cur.fat > (female ? 32 : 25) ? 'high' : cur.fat < (female ? 18 : 10) ? 'low' : 'normal',
    stale: daysBetween(last.date, date) > 21,
  };
}

const kgS = (v) => String(Math.abs(Math.round(v * 10) / 10)).replace('.', ',');
// Was bedeutet die Körperzusammensetzung für die heutige Einheit?
export function compAdjust(data, date = todayISO()) {
  const out = { mainDelta: 0, dropCond: false, addCond: false, notes: [] };
  const bc = bodyComp(data, date);
  if (!bc || bc.stale) return out;
  const goal = goalOf(data);
  const build = ['muscle', 'strength', 'fitness'].includes(goal.id) || (goal.id === 'sport' && goal.season === 'pause');
  if (bc.dMuscle != null && bc.dMuscle <= -0.5) {
    out.mainDelta = 1; out.dropCond = true;
    out.notes.push(`Muskelmasse in ${bc.weeks} Wochen um ${kgS(bc.dMuscle)} kg gesunken – heute mehr Kraftreiz (Hauptübungen +1 Satz) und kein intensiver Finisher. Kaloriendefizit ggf. verkleinern, Protein 1,6–2,2 g/kg.`);
  } else if (bc.dFat != null && bc.dFat >= 1 && build && !(bc.dMuscle != null && bc.dMuscle >= 0.5)) {
    out.addCond = goal.id !== 'sport';
    out.notes.push(`Körperfett in ${bc.weeks} Wochen +${kgS(bc.dFat)} %-Punkte bei kaum mehr Muskelmasse – ${out.addCond ? 'Ausdauer-Finisher dazu, ' : ''}Kalorienüberschuss etwas verringern (ca. 200–300 kcal).`);
  } else if (bc.dFat != null && bc.dFat >= 1 && goal.id === 'lose') {
    out.notes.push(`Körperfett steigt trotz Ziel Abnehmen (+${kgS(bc.dFat)} %-Punkte) – Kaloriendefizit und Alltagsbewegung prüfen.`);
  } else if (bc.dFat != null && bc.dFat <= -1 && (bc.dMuscle == null || bc.dMuscle >= -0.3)) {
    out.notes.push(`Körperfett −${kgS(bc.dFat)} %-Punkte in ${bc.weeks} Wochen${bc.dMuscle != null ? ` bei ${bc.dMuscle >= 0 ? '+' : '−'}${kgS(bc.dMuscle)} kg Muskelmasse` : ''} – weiter so.`);
  }
  if (bc.level === 'high' && build && !out.dropCond && goal.id !== 'sport') {
    if (!out.addCond) out.notes.push(`Körperfett ca. ${kgS(bc.cur.fat)} % – Muskelaufbau mit Ausdauer-Finishern und ohne Kalorienüberschuss (Rekomposition) ist sinnvoll.`);
    out.addCond = true;
  }
  if (bc.level === 'low' && goal.id === 'lose') {
    out.dropCond = true;
    out.notes.push(`Körperfett nur noch ca. ${kgS(bc.cur.fat)} % – höchstens langsam weiter abnehmen, Muskelerhalt hat Vorrang (kein intensiver Finisher).`);
  }
  return out;
}

// ---------- Rückmeldungen nach dem Training ----------
export const PAIN_NAME = { knie: 'Knie', schulter: 'Schulter', ruecken: 'Rücken', ellbogen: 'Ellbogen', huefte: 'Hüfte', sprunggelenk: 'Sprunggelenk' };

// Anstrengung automatisch aus den Wiederholungen: viele Sätze unter dem Ziel = zu schwer,
// fast alle am oberen Ende = zu leicht
export function autoEffort(session) {
  let total = 0; let miss = 0; let top = 0;
  for (const b of session.blocks) for (const it of b.items) {
    if (EX[it.exId]?.cat !== 'strength') continue;
    for (const st of it.sets || []) {
      if (!st.done || !(Number(st.r) > 0)) continue;
      total++; if (Number(st.r) < it.lo) miss++; if (Number(st.r) >= it.hi) top++;
    }
  }
  if (total < 3) return '';
  if (miss / total >= 0.5) return 'too_hard';
  if (top / total >= 0.8) return 'easy';
  return 'right';
}
export const effortOf = (s) => (s.feedback && s.feedback.effort) || s.autoEffort || '';

// ---------- Begrenzte Hanteln zu Hause ----------
// Liegt der Richtwert über der schwersten Kurzhantel: Hantel-Maximum nehmen und den Wdh.-Bereich anheben.
// Auch 15–30 Wdh. bauen nahe am Muskelversagen Muskeln auf (Schoenfeld 2021).
function capDumbbell(data, ex, item, equip) {
  const cap = parseFloat(String(data.profile.homeMaxDb || '').replace(',', '.'));
  if (!(cap > 0) || data.location !== 'home' || !ex.equip.includes('dumbbell') || ex.load !== 'kg' || !equip.includes('dumbbell')) return;
  const w = Number(item.sets[0]?.tw);
  if (!(w > cap)) return;
  item.sets.forEach((st) => { st.tw = cap; if (st.w === '' || Number(st.w) > cap) st.w = cap; });
  const lo = Math.max(item.hi, Math.min(15, item.lo + 6)); const hi = Math.min(30, Math.max(lo + 5, item.hi + 8));
  item.lo = lo; item.hi = hi;
  item.note = `Schwerste Hantel ${String(cap).replace('.', ',')} kg – mehr Wdh., langsam ablassen.`;
}

// ---------- Befinden heute (Selbsteinschätzung) ----------
// Autoregulation: müde → weniger Volumen und keine zusätzliche Ermüdung, fit → etwas mehr bei den Hauptübungen
export const feelOf = (data, date = todayISO()) => (data.today && data.today.date === date ? data.today.feel : 'normal');

// ---------- Ausgleich bei Beschwerden ----------
// Statt Schonung: gezielte Stabilisation/Kräftigung (gut belegt) plus Mobilität und Dehnung für die Region.
// Je Gruppe wird die erste verfügbare Übung genommen. Schmerz-Monitoring statt Pause (Silbernagel 2007).
export const REGION_WORK = {
  sprunggelenk: { stab: [['sl_balance', 'star_balance'], ['ankle_eversion_band', 'bw_calf']], warm: ['ankle_mob'], cool: ['calf_stretch'] },
  knie: { stab: [['wall_sit', 'spanish_squat'], ['clamshell', 'step_down']], warm: ['leg_swings'], cool: ['couch_stretch', 'ham_stretch'] },
  schulter: { stab: [['ext_rotation_band', 'ext_rotation_cable', 'ext_rotation_db', 'prone_er'], ['wall_slide', 'scap_pushup', 'ytw_bw']], warm: ['band_pull_apart', 'arm_circles'], cool: ['sleeper_stretch', 'doorway_stretch'] },
  ruecken: { stab: [['bird_dog', 'dead_bug'], ['side_plank', 'band_pallof']], warm: ['cat_cow'], cool: ['childs_pose', 'figure4_stretch'] },
  ellbogen: { stab: [['wrist_ext_ecc', 'wrist_ext_iso']], warm: ['arm_circles'], cool: ['forearm_stretch'] },
  huefte: { stab: [['adductor_squeeze', 'copenhagen'], ['clamshell', 'side_plank']], warm: ['hip_9090'], cool: ['adductor_stretch', 'pigeon'] },
};
export const PAIN_FOCUS_DAYS = 28;

// Regionen mit Beschwerden in den letzten 4 Wochen (bis man sie als „wieder gut“ markiert)
export function painFocus(data, date = todayISO()) {
  const last = {};
  for (const s of data.sessions) {
    if (!s.feedback || !(s.feedback.pain || []).length) continue;
    const d = daysBetween(s.date, date);
    if (d < 0 || d >= PAIN_FOCUS_DAYS) continue;
    s.feedback.pain.forEach((p) => { if (!last[p] || s.date > last[p]) last[p] = s.date; });
  }
  const cleared = data.painCleared || {};
  const zones = (data.profile.zones || []).filter((z) => REGION_WORK[z]);
  const reported = Object.entries(last).filter(([p, d]) => REGION_WORK[p] && !zones.includes(p) && !(cleared[p] && cleared[p] >= d))
    .map(([region, since]) => ({ region, since, until: todayISO(new Date(new Date(since + 'T12:00:00').getTime() + PAIN_FOCUS_DAYS * 86400000)) }));
  // Dauerhafte Problemzonen aus dem Profil
  return [...zones.map((region) => ({ region, permanent: true })), ...reported];
}

// Ergänzt eine Einheit um Ausgleichsübungen. full = auch Stabilisationsblock (nicht bei Lauf-/HYROX-Einheiten
// und der Aktivierung vor dem Spiel – dort nur Mobilität und Dehnen).
export function addRegionWork(data, session, equip, { full = true } = {}) {
  const focus = painFocus(data);
  if (!focus.length) return session;
  const inSession = new Set(session.blocks.flatMap((b) => b.items.map((i) => i.exId)));
  const ok = (id) => EX[id] && available(EX[id], equip) && !inSession.has(id) && !familyBlocked([...inSession]).includes(id);
  const take = (id) => { inSession.add(id); return id; };
  const stab = []; const warm = []; const cool = [];
  for (const { region } of focus) {
    const w = REGION_WORK[region];
    if (full) w.stab.forEach((grp) => { const id = grp.find(ok); if (id && stab.length < 4) stab.push(take(id)); });
    const wu = w.warm.find(ok); if (wu && warm.length < 2) warm.push(take(wu));
    w.cool.filter(ok).slice(0, 2).forEach((id) => { if (cool.length < 4) cool.push(take(id)); });
  }
  const names = focus.map((f) => PAIN_NAME[f.region]).join(', ');
  const wb = session.blocks.find((b) => b.type === 'warmup');
  if (wb) warm.forEach((id) => wb.items.push(makeItem(data, EX[id], 0)));
  const cb = session.blocks.find((b) => b.type === 'cooldown');
  if (cb) cool.forEach((id) => cb.items.push(makeItem(data, EX[id], 0)));
  if (stab.length) {
    const items = stab.map((id) => { const it = makeItem(data, EX[id], 2, { rest: 45 }); it.prio = 1; return it; });
    const at = session.blocks.findIndex((b) => ['strength', 'conditioning', 'cooldown'].includes(b.type));
    session.blocks.splice(at < 0 ? session.blocks.length : at, 0, { type: 'stability', title: `Ausgleich: ${names}`, items });
  }
  // Erklärung und Schmerz-Regel stehen unter Mehr → Trainingseinheiten erklärt, nicht in jeder Einheit
  return session;
}

export function feedbackAdjust(data, templateId, date = todayISO()) {
  const out = { setDelta: 0, mainDelta: 0, deload: false, dropCond: false, vary: false, avoid: [...(data.dislikes || [])], pain: [], notes: [] };
  const recent = data.sessions.filter((s) => (s.feedback || s.autoEffort) && daysBetween(s.date, date) >= 0 && daysBetween(s.date, date) < 10);
  if (!recent.length) return out;
  const rated = recent.filter((s) => effortOf(s) && !s.reentry); // Wiedereinstieg ist absichtlich leicht
  const lastEff = rated.length ? effortOf(rated[rated.length - 1]) : '';
  const heavy = rated.slice(-3).filter((s) => effortOf(s) === 'too_hard').length;
  if (heavy >= 2) {
    out.deload = true; out.setDelta = -1; out.dropCond = true;
    out.notes.push('Zuletzt mehrmals viele Sätze unter dem Wdh.-Ziel – heute Deload-Charakter (weniger Sätze, −10 % Gewicht).');
  } else if (lastEff === 'too_hard') {
    out.setDelta = -1; out.dropCond = true;
    out.notes.push('Letzte Einheit: viele Sätze unter dem Wdh.-Ziel – heute 1 Satz weniger pro Übung und kein Finisher.');
  } else if (lastEff === 'easy') {
    out.mainDelta = 1;
    out.notes.push('Letzte Einheit: fast alle Sätze am oberen Wdh.-Ende – heute 1 Satz mehr bei den Hauptübungen.');
  }
  const sameTpl = [...recent].reverse().find((s) => s.template === templateId && s.feedback);
  if (sameTpl && sameTpl.feedback.liked === 'no') { out.vary = true; out.notes.push('Diese Einheit hat dir zuletzt nicht gefallen – heute andere Übungsvarianten.'); }
  // Beschwerden: keine Schonung mehr – stattdessen Ausgleichsübungen für die Region (addRegionWork)
  return out;
}

// ---------- Muskelbeschwerden: Zerrung (nach dem Training) und Muskelkater (vor dem Training) ----------
// Zerrung: Woche 1 belastende Übungen ersetzen, nicht dehnen, sanfte Halteübung; Woche 2 Übungen mit −30 %
// zurück; Sprints/Sprünge erst ab Woche 3. Früher Reha-Beginn verkürzt die Pause (Bayer 2017), Schmerz bis
// 4/10 ist dabei so wirksam wie schmerzfrei (Hickey 2020). Muskelkater: harmlos, lockere Bewegung lindert
// (Cheung 2003) – nur 1 Satz weniger und ruhiges Ablassen.
export const MUSCLE_NAME = {
  brust: 'Brust', ruecken: 'oberer Rücken', schultern: 'Schultern', bizeps: 'Bizeps', trizeps: 'Trizeps',
  quadrizeps: 'Oberschenkel vorne', beinbeuger: 'Beinbeuger', gesaess: 'Gesäß', waden: 'Waden', adduktoren: 'Adduktoren/Leiste', bauch: 'Bauch',
};
export const STRAIN_DAYS = 28;
const LEG_MUSCLES = ['quadrizeps', 'beinbeuger', 'gesaess', 'waden', 'adduktoren'];
const ADDUCTOR_EX = ['copenhagen', 'copenhagen_short', 'adductor_squeeze', 'lateral_lunge', 'cossack_squat', 'lateral_bound', 'sl_lateral_hop'];
// Sprints, Sprünge und schnelle Wechsel – bei Zerrungen im Bein bis Ende Woche 2 tabu
const FAST_LEG_COND = ['sprints', 'shuttle_runs', 'rsa_sprints', 'stair_intervals', 'tabata_bw', 'sled_intervals', 'run_intervals', 'kb_emom', 'db_complex'];
const fastLegs = (ex) => ex.slot === 'power_lower' || ['sprint_short', 'cod'].includes(ex.slot) || ex.id === 'sl_landing' || FAST_LEG_COND.includes(ex.id);
// Ausdauer-Formen, die den Oberkörper stark fordern
const UPPER_COND = { ruecken: ['row_2k', 'skierg_intervals', 'db_complex'], schultern: ['skierg_intervals', 'db_complex'], trizeps: ['skierg_intervals', 'db_complex'], bizeps: ['row_2k', 'db_complex'], brust: ['db_complex'] };
// Maximal exzentrische Übungen erst ab Woche 3
const MAX_ECC = ['nordic_curl', 'reverse_nordic', 'neg_pullup'];
const STRAIN_STRETCH = {
  beinbeuger: ['ham_stretch', 'supine_ham', 'seated_fold', 'down_dog'], waden: ['calf_stretch', 'down_dog'], adduktoren: ['adductor_stretch', 'butterfly', 'side_lunge_hold'],
  quadrizeps: ['couch_stretch', 'hip_flexor_kneel', 'standing_quad'], gesaess: ['pigeon', 'figure4_stretch', 'knee_to_shoulder', 'hip_9090_hold'], brust: ['doorway_stretch', 'hands_behind_back'],
  ruecken: ['lat_stretch', 'side_stretch'], schultern: ['sleeper_stretch', 'cross_body_shoulder'], bizeps: ['biceps_wall'], trizeps: ['triceps_stretch'], bauch: ['cobra'],
};
// Woche 1 einer Zerrung: Dehnungen des Muskels (alle Varianten) fallen weg
function noStretchIds(data) {
  return new Set(strainFocus(data).filter((f) => f.phase === 1).flatMap((f) => STRAIN_STRETCH[f.muscle] || []));
}
const STRAIN_HOLD = {
  beinbeuger: 'iso_ham_bridge', waden: 'iso_calf_hold', quadrizeps: 'wall_sit', adduktoren: 'adductor_squeeze', gesaess: 'iso_glute_bridge',
  brust: 'iso_palm_press', ruecken: 'iso_row_hold', schultern: 'iso_shoulder_wall', bizeps: 'iso_curl_hold', trizeps: 'iso_triceps_press', bauch: 'iso_brace',
};
export const isLegMuscle = (m) => LEG_MUSCLES.includes(m);
// Belastet die Übung den Muskel hauptsächlich? (Hauptmuskel; bei Würfen/Sprüngen die beteiligten Muskeln)
export const loadsMuscle = (ex, m) => (m === 'adduktoren' ? ADDUCTOR_EX.includes(ex.id) : ex.prim.includes(m) || (ex.cat === 'power' && ex.sec.includes(m)));
const plusDays = (iso, n) => todayISO(new Date(new Date(iso + 'T12:00:00').getTime() + n * 86400000));

// Gemeldete Zerrungen der letzten 4 Wochen (bis „wieder gut“); phase 1 = Woche 1, 2 = Woche 2, 3 = ab Woche 3
export function strainFocus(data, date = todayISO()) {
  const last = {};
  for (const s of data.sessions) {
    const list = (s.feedback && s.feedback.strain) || [];
    const d = daysBetween(s.date, date);
    if (!list.length || d < 0 || d >= STRAIN_DAYS) continue;
    list.forEach((m) => { if (MUSCLE_NAME[m] && (!last[m] || s.date > last[m])) last[m] = s.date; });
  }
  const cleared = data.strainCleared || {};
  return Object.entries(last).filter(([m, d]) => !(cleared[m] && cleared[m] >= d)).map(([muscle, since]) => {
    const day = daysBetween(since, date);
    return { muscle, since, day, phase: day < 7 ? 1 : day < 14 ? 2 : 3, until: plusDays(since, STRAIN_DAYS) };
  });
}

// Muskelkater gilt am Tag der Angabe und am Folgetag
export const soreActive = (data, date = todayISO()) => !!(data.sore && data.sore.date && daysBetween(data.sore.date, date) >= 0 && daysBetween(data.sore.date, date) <= 1);
export const soreMuscles = (data, date = todayISO()) => (soreActive(data, date) ? (data.sore.muscles || []).filter((m) => MUSCLE_NAME[m]) : []);

// Übungen, die wegen einer Zerrung heute nicht vorkommen dürfen
export function strainAvoid(data, date = todayISO()) {
  const out = new Set();
  for (const f of strainFocus(data, date)) {
    if (f.phase === 3) continue;
    for (const ex of Object.values(EX)) {
      if (ex.slot === 'rehab' || ex.cat === 'mobility') continue;
      if (isLegMuscle(f.muscle) && fastLegs(ex)) out.add(ex.id);
      else if ((UPPER_COND[f.muscle] || []).includes(ex.id)) out.add(ex.id);
      else if (loadsMuscle(ex, f.muscle) && (f.phase === 1 || ex.cat === 'power' || MAX_ECC.includes(ex.id))) out.add(ex.id);
    }
  }
  return [...out];
}

// Lauf-Hinweis bei Beschwerden im Bein (Zerrung Woche 1–2 oder Muskelkater) – sonst ''
export function legComplaint(data, date = todayISO()) {
  const st = strainFocus(data, date).find((f) => f.phase < 3 && isLegMuscle(f.muscle));
  if (st) return `Zerrung (${MUSCLE_NAME[st.muscle]}, Woche ${st.phase}) – nur locker und schmerzfrei laufen, keine Sprints.`;
  const so = soreMuscles(data, date).filter(isLegMuscle);
  if (so.length) return `Muskelkater (${so.map((m) => MUSCLE_NAME[m]).join(', ')}) – heute nur locker laufen.`;
  return '';
}

// Wendet Zerrung und Muskelkater auf eine fertige Einheit an (vor der Zeitkürzung)
export function applyMuscleCare(data, session, equip) {
  const strains = strainFocus(data).filter((f) => f.phase < 3);
  const sore = soreMuscles(data);
  if (strains.length) {
    // Woche 1: den gezerrten Muskel nicht dehnen
    // (Regel-Dehnungen werden ersetzt – durch eine andere Variante oder einen anderen belasteten Bereich)
    const noStretch = noStretchIds(data);
    session.blocks.forEach((b) => { if (['warmup', 'cooldown'].includes(b.type)) b.items = b.items.filter((it) => it.coolAuto || !noStretch.has(it.exId)); });
    refreshStretches(data, session, equip);
    // Woche 2: Übungen für den Muskel kommen mit −30 % Gewicht zurück
    const p2 = strains.filter((f) => f.phase === 2).map((f) => f.muscle);
    session.blocks.forEach((b) => b.items.forEach((it) => {
      const ex = EX[it.exId];
      if (!ex || ex.cat !== 'strength' || ex.slot === 'rehab' || !p2.some((m) => loadsMuscle(ex, m))) return;
      it.reduced = true;
      let cut = false;
      it.sets.forEach((x) => { const w = Number(x.tw); if (w > 0) { const v = roundTo(w * 0.7, ex.inc || 1); x.tw = v; x.w = v; cut = true; } });
      it.note = `Nach Zerrung: ${cut ? '−30 % Gewicht' : 'ruhig und kontrolliert'}, Schmerz bis 4/10 okay.`;
    }));
    // Woche 1–2: sanfte Halteübung für den Muskel, direkt nach dem Aufwärmen
    const inSession = new Set(session.blocks.flatMap((b) => b.items.map((i) => i.exId)));
    const holds = [...new Set(strains.map((f) => STRAIN_HOLD[f.muscle]))].filter((id) => EX[id] && available(EX[id], equip) && !inSession.has(id));
    if (holds.length) {
      const items = holds.map((id) => { const it = makeItem(data, EX[id], 3, { rest: 45 }); it.prio = 1; it.note = 'Nur leicht ziehen lassen (bis 4/10).'; return it; });
      const at = session.blocks.findIndex((b) => b.type !== 'warmup');
      const names = strains.map((f) => `${MUSCLE_NAME[f.muscle]} · Woche\u00a0${f.phase}`).join(', ');
      session.blocks.splice(at < 0 ? session.blocks.length : at, 0, { type: 'stability', strain: true, title: names, items });
    }
    if (session.template === 'HYX' && strains.some((f) => isLegMuscle(f.muscle))) {
      session.note = [session.note, 'Zerrung im Bein: Läufe nur locker, Stationen weglassen, die schmerzen.'].filter(Boolean).join(' ');
    }
  }
  if (sore.length) {
    let hit = 0;
    session.blocks.forEach((b) => b.items.forEach((it) => {
      const ex = EX[it.exId];
      if (!ex || !['strength', 'power'].includes(ex.cat) || ex.slot === 'rehab' || !it.sets.length) return;
      if (!sore.some((m) => loadsMuscle(ex, m) || (isLegMuscle(m) && ex.slot === 'power_lower'))) return;
      if (it.sets.length > 2) it.sets.pop();
      if (it.tempo && it.tempo !== '4-0-X') { const [e, p, c] = it.tempo.split('-'); if (Number(e) > 2) it.tempo = `2-${p}-${c}`; }
      hit += 1;
    }));
    if (hit) session.note = [session.note, `Muskelkater (${sore.map((m) => MUSCLE_NAME[m]).join(', ')}): 1 Satz weniger und ruhiges Ablassen bei diesen Übungen – lockere Bewegung lindert den Kater.`].join(' ').trim();
  }
  return session;
}

// ---------- Persönliche Rekorde ----------
const num = (v) => parseFloat(String(v ?? '').replace(',', '.')) || 0;
function runEntries(data, exclude) {
  const out = [];
  for (const s of data.sessions) {
    if (s.id === exclude) continue;
    for (const b of s.blocks) for (const it of b.items) if (it.run && num(it.run.km) > 0) out.push({ km: num(it.run.km), min: num(it.run.min), date: s.date });
  }
  for (const a of data.activities || []) if (a.type === 'jogging' && num(a.km) > 0) out.push({ km: num(a.km), min: num(a.minutes), date: a.date });
  return out;
}
const paceOf = (r) => (r.km >= 3 && r.min > 0 ? r.min / r.km : null);

// Rekorde nur für Kraftübungen: keine Ausgleichs-, Rumpf-, Präventions- und Reha-Übungen, keine Schnellkraft,
// keine Bänder und nichts aus dem Ausgleich-Block. Körpergewichtsübungen zählen Wdh. statt geschätztem 1RM.
const RECORD_SLOTS = ['squat', 'hinge', 'lunge', 'hpush', 'hpull', 'vpush', 'vpull', 'knee_flexion', 'quad_iso', 'calf', 'chest_iso', 'side_delt', 'biceps', 'triceps'];
const NO_RECORD = ['ytw_bw'];
export const recordEligible = (ex) => !!ex && ex.cat === 'strength' && ex.load !== 'none' && RECORD_SLOTS.includes(ex.slot) && !ex.equip.includes('band') && !NO_RECORD.includes(ex.id);
// Kraftverlauf (geschätztes 1RM) nur, wo Epley Sinn ergibt: Kraftübungen ohne Halteübungen (Sekunden)
export const trendable = (ex) => recordEligible(ex) && ex.unit !== 's';
// Bester Satz: Körpergewicht = meiste Wdh. (bei Gleichstand mehr Zusatzgewicht), sonst höchstes geschätztes 1RM
const betterSet = (a, b) => (a.bw ? a.r > b.r || (a.r === b.r && a.w > b.w) : a.e1rm > b.e1rm);

// Rekorde einer abgeschlossenen Einheit im Vergleich zu allen früheren Einheiten
export function sessionRecords(data, session) {
  const prior = data.sessions.filter((x) => x.id !== session.id);
  const best = (exId) => {
    const ex = EX[exId]; let e1 = 0; let w = 0; let top = null;
    for (const p of prior) for (const b of p.blocks) {
      if (b.type === 'stability') continue;
      for (const it of b.items) {
        if (it.exId !== exId) continue;
        for (const st of it.sets || []) {
          if (!st.done || !(Number(st.r) > 0)) continue;
          const c = { bw: ex.load === 'bw', r: Number(st.r), w: Number(st.w) || 0, e1rm: e1rm(loadOf(data, ex, st.w, p.date), Number(st.r)) };
          if (!top || betterSet(c, top)) top = c;
          e1 = Math.max(e1, c.e1rm); w = Math.max(w, c.w);
        }
      }
    }
    return top ? { e1, w, r: top.r, rw: top.w } : null;
  };
  const recs = [];
  for (const b of session.blocks) for (const it of b.items) {
    const ex = EX[it.exId];
    if (!ex) continue;
    const sets = (it.sets || []).filter((st) => st.done && Number(st.r) > 0);
    if (sets.length && b.type !== 'stability' && recordEligible(ex) && ex.load === 'bw') {
      const prev = best(ex.id);
      if (prev) {
        const top = sets.reduce((a, st) => { const c = { bw: true, r: Number(st.r), w: Number(st.w) || 0 }; return betterSet(c, a) ? c : a; }, { bw: true, r: 0, w: 0 });
        const maxW = Math.max(...sets.map((st) => Number(st.w) || 0));
        if (betterSet(top, { bw: true, r: prev.r, w: prev.rw })) recs.push({ exId: ex.id, kind: 'reps', r: top.r, w: top.w, prevR: prev.r, prevW: prev.rw, bw: true });
        else if (maxW > prev.w && maxW > 0) recs.push({ exId: ex.id, kind: 'weight', value: maxW, prev: prev.w, bw: true });
      }
    } else if (sets.length && b.type !== 'stability' && recordEligible(ex)) {
      const prev = best(ex.id);
      if (prev) {
        const top = sets.reduce((a, st) => { const e = e1rm(loadOf(data, ex, st.w, session.date), Number(st.r)); return e > a.e ? { e, w: Number(st.w) || 0, r: Number(st.r) } : a; }, { e: 0, w: 0, r: 0 });
        const maxW = Math.max(...sets.map((st) => Number(st.w) || 0));
        if (ex.cat === 'strength' && top.e > prev.e1 + 0.4) recs.push({ exId: ex.id, kind: '1rm', value: top.e, prev: prev.e1, w: top.w, r: top.r, bw: ex.load === 'bw' });
        else if (maxW > prev.w && maxW > 0) recs.push({ exId: ex.id, kind: 'weight', value: maxW, prev: prev.w, bw: ex.load === 'bw' });
      }
    }
    if (it.run && num(it.run.km) > 0) {
      const runs = runEntries(data, session.id);
      const cur = { km: num(it.run.km), min: num(it.run.min) };
      if (runs.length) {
        const longest = Math.max(...runs.map((r) => r.km));
        if (cur.km > longest) recs.push({ kind: 'distance', value: cur.km, prev: longest });
        const paces = runs.map(paceOf).filter(Boolean);
        const p = paceOf(cur);
        if (p && paces.length && p < Math.min(...paces)) recs.push({ kind: 'pace', value: p, prev: Math.min(...paces) });
      }
    }
  }
  return recs;
}

// Bestwerte für die Rekordliste im Fortschritt
export function allRecords(data) {
  const best = new Map(); const cnt = {};
  for (const s of data.sessions) for (const b of s.blocks) {
    if (b.type === 'stability') continue;
    for (const it of b.items) {
      const ex = EX[it.exId];
      if (!recordEligible(ex)) continue;
      const sets = (it.sets || []).filter((st) => st.done && Number(st.r) > 0);
      if (sets.length) cnt[ex.id] = (cnt[ex.id] || 0) + 1;
      for (const st of sets) {
        const w = Number(st.w) || 0; const r = Number(st.r);
        const c = { exId: ex.id, name: ex.name, w, r, date: s.date, bw: ex.load === 'bw', unit: ex.unit, e1rm: Math.round(e1rm(loadOf(data, ex, w, s.date), r) * 10) / 10 };
        const cur = best.get(ex.id);
        if (!cur || betterSet(c, cur)) best.set(ex.id, c);
      }
    }
  }
  const MAIN = ['squat', 'hinge', 'hpush', 'vpull', 'vpush', 'hpull', 'lunge'];
  const rank = (id) => { const i = MAIN.indexOf(EX[id].slot); return i < 0 ? 99 : i; };
  const lifts = [...best.values()].sort((a, b) => rank(a.exId) - rank(b.exId) || cnt[b.exId] - cnt[a.exId]);
  const runs = runEntries(data, null);
  const longest = runs.reduce((a, r) => (!a || r.km > a.km ? r : a), null);
  const fastest = runs.filter(paceOf).reduce((a, r) => (!a || paceOf(r) < paceOf(a) ? r : a), null);
  return { lifts, longest, fastest };
}

// ---------- Nachgetragene Aktivitäten ----------
// Abgeschlossene Laufeinheiten als Aktivitäten (für Belastung, Interferenz, Claude)
export function runActivities(data) {
  const out = [];
  for (const s of data.sessions) {
    for (const b of s.blocks) for (const it of b.items) {
      const num = (v) => parseFloat(String(v ?? '').replace(',', '.')) || 0;
      if (EX[it.exId]?.cat !== 'run' || !(it.done || num(it.run?.min) > 0)) continue;
      const min = num(it.run?.min) || RUN_MIN[it.exId] || 40;
      const km = num(it.run?.km);
      out.push({ id: `run-${s.id}`, type: 'jogging', date: s.date, minutes: min, intensity: RUN_INTENSITY[it.exId] || 'mittel', ...(km > 0 ? { km } : {}), note: EX[it.exId].name, fromPlan: true, runType: it.exId });
    }
  }
  return out;
}

export function recentActivities(data, days, endDate = todayISO()) {
  return [...(data.activities || []), ...runActivities(data)].filter((a) => { const d = daysBetween(a.date, endDate); return d >= 0 && d < days; });
}

export const RUN_MIN = { hx_runs: 30, run_easy: 40, run_4x4: 45, run_3030: 40, run_tempo: 45, run_fartlek: 40, run_sprints: 35, run_long: 65, run_1515: 32, run_rsa: 32, run_shuttle: 32, run_hills: 45 };
const RUN_INTENSITY = { hx_runs: 'hart', run_easy: 'leicht', run_long: 'mittel', run_fartlek: 'mittel', run_4x4: 'hart', run_3030: 'hart', run_tempo: 'hart', run_sprints: 'hart', run_1515: 'hart', run_rsa: 'hart', run_shuttle: 'hart', run_hills: 'hart' };

// Mindestens 2 eingetragene Ausdauereinheiten in 14 Tagen und keine davon locker (Zone 2 oder langer Lauf) → die
// nächste locker, bis dahin keine Intervalle und kein Finisher. Nicht beim Sportart-Ziel (Teamtraining ist
// spielnah intensiv) und nicht im Tapering. Liefert die Anzahl der Einheiten oder 0.
export function easyCardioDue(data, date = todayISO()) {
  const dtr = daysToRace(data, date);
  if (goalOf(data).id === 'sport' || (dtr !== null && dtr <= 14)) return 0;
  const list = recentActivities(data, 14, date).filter((a) => ACT[a.type]?.cardio && Number(a.minutes) >= 20 && a.runType !== 'hx_runs');
  const easy = list.some((a) => a.intensity === 'leicht' || a.runType === 'run_long') || cardioStimuli(data, date, 14).some((x) => x.kind === 'easy');
  return list.length >= 2 && !easy ? list.length : 0;
}

// Polarisiert: hart nur nach lockeren Tagen, sonst locker. Ziel bestimmt Schwerpunkte
// (z. B. Marathon: wöchentlicher langer Lauf), vor dem Wettkampf Tapering.
export function autoRunType(data) {
  const goal = goalOf(data);
  const { deload } = blockInfo(data);
  const dtr = daysToRace(data);
  if (dtr !== null && dtr <= 3) return { id: 'run_easy', why: `Noch ${dtr} Tage bis zum Wettkampf – nur kurz und locker.` };
  const leg = legComplaint(data);
  if (leg) return { id: 'run_easy', why: leg };
  const runsAll = runActivities(data);
  const hadLongWeek = runsAll.some((r) => r.runType === 'run_long' && daysBetween(r.date, todayISO()) < 6);
  const lastHard = [...data.sessions].reverse().find((x) => daysBetween(x.date, todayISO()) < 2 && effortOf(x) === 'too_hard');
  if (lastHard) return { id: 'run_easy', why: 'Locker, weil bei deiner letzten Einheit viele Sätze unter dem Wdh.-Ziel lagen.' };
  if (feelOf(data) === 'tired') return { id: 'run_easy', why: 'Du fühlst dich heute müde – nur locker laufen (oder Pause).' };
  if (goal.id === 'sport') return sportRunType(data, goal, deload);
  if (deload) {
    if (goal.longRun && !hadLongWeek && !(dtr !== null && dtr <= 10)) return { id: 'run_long', why: 'Deload-Woche: langer Lauf etwas kürzer (ca. 45–60 min), ganz locker.' };
    return { id: 'run_easy', why: 'Deload-Woche – nur locker.' };
  }
  const noEasy = easyCardioDue(data);
  if (noEasy) return goal.longRun ? { id: 'run_long', why: 'Langer, lockerer Lauf – zuletzt war keine Ausdauereinheit locker.' } : { id: 'run_easy', why: `Zuletzt ${noEasy} Ausdauereinheiten, keine locker – heute 30–45 min Zone 2.` };
  const last2 = recentActivities(data, 2);
  const hard = last2.find((a) => ACT[a.type]?.cardio && a.intensity === 'hart');
  if (hard) return { id: 'run_easy', why: `Locker, weil ${activityName(hard)} (hart) erst vor Kurzem war.` };
  const runs = runActivities(data);
  const lastRun = runs[runs.length - 1];
  if (lastRun && RUN_INTENSITY[lastRun.runType] !== 'leicht' && daysBetween(lastRun.date, todayISO()) < (lastRun.runType === 'run_long' ? 2 : 4)) {
    return { id: 'run_easy', why: `Locker, weil dein letzter Lauf (${EX[lastRun.runType]?.name || 'intensiv'}) fordernd war.` };
  }
  const runTarget = rotationFor(data).filter((x) => x === 'RUN').length;
  const runsWeek = recentActivities(data, 7).filter((a) => a.type === 'jogging' && a.runType !== 'hx_runs').length;
  if (runTarget && runsWeek >= runTarget) return { id: 'run_easy', why: `Wochenziel (${runTarget} ${runTarget === 1 ? 'Lauf' : 'Läufe'}) schon erreicht – heute nur locker.` };
  // Polarisiert (Ausdauer, Marathon): höchstens 1 harter Lauf in 7 Tagen (ab 4 Läufen pro Woche 2), der Rest
  // locker oder lang – etwa 80/20 (Stöggl & Sperlich 2014). Gilt auch im Tapering (dann ohne langen Lauf).
  if (['endurance', 'marathon'].includes(goal.id)) {
    const hardWeek = runs.filter((r) => daysBetween(r.date, todayISO()) < 7 && RUN_INTENSITY[r.runType] === 'hart').length;
    if (hardWeek >= (runTarget >= 4 ? 2 : 1)) {
      const longDue = goal.longRun && !(dtr !== null && dtr <= 10) && !runs.some((r) => r.runType === 'run_long' && daysBetween(r.date, todayISO()) < 6);
      return longDue ? { id: 'run_long', why: 'Langer Lauf dieser Woche steht noch aus.' } : { id: 'run_easy', why: 'Diese Woche gab es schon einen harten Lauf – polarisiert heißt: der Rest locker.' };
    }
  }
  const taper = dtr !== null && dtr <= 10;
  const hadLong = runs.some((r) => r.runType === 'run_long' && daysBetween(r.date, todayISO()) < 6);
  if (goal.longRun && !hadLong && !taper) return { id: 'run_long', why: 'Langer Lauf dieser Woche steht noch aus.' };
  const cycle = goal.runCycle.filter((id) => !(taper && id === 'run_long'));
  const nKey = runs.filter((r) => cycle.includes(r.runType)).length;
  const id = cycle[nKey % cycle.length];
  return { id, why: taper ? `Tapering (noch ${dtr} Tage): kurzer, knackiger Reiz.` : 'Intensiver Reiz – du bist ausgeruht genug.' };
}

// Sportart-Ziel: nicht polarisiert wie im Ausdauersport, sondern spielnahe kurze, intensive Formate
// (15/15, wiederholte Sprints mit Richtungswechsel, Pendelintervalle; Buchheit & Laursen 2013, Bishop 2011).
// Locker nur zur Erholung: rund ums Spiel, nach harten Tagen, wenn das Wochenlimit erreicht ist.
const SPORT_RUN_WHY = {
  run_4x4: 'Aerobe Basis – 4×4 hebt die VO₂max und die Laufleistung im Spiel (Helgerud 2001).',
  run_1515: 'Spielnah: kurze, intensive Belastungen mit kurzen Pausen – Ausdauer für wiederholte Antritte.',
  run_rsa: 'Spielnah: wiederholte Sprints mit Richtungswechsel – schnell bleiben, auch spät im Spiel.',
  run_shuttle: 'Spielnah: viele Wenden und Tempowechsel wie auf dem Feld.',
  run_sprints: 'Schnelligkeit: kurze Sprints mit voller Pause.',
  run_fartlek: 'Lockere Grundlage mit Tempowechseln – gut in der Saisonpause.',
  run_tempo: 'Grundlage in der Saisonpause: zügig an der Schwelle.',
};
function sportRunType(data, goal, deload) {
  const today = todayISO();
  const mi = matchInfo(data);
  const easy = (why) => ({ id: 'run_easy', why });
  if (mi && (mi.toMatch === 0 || mi.sinceMatch === 0)) return easy('Spieltag – höchstens 15–20 min ganz locker zum Auflockern.');
  if (mi && mi.toMatch != null && mi.toMatch <= 2) return easy(`${mi.toMatch === 1 ? 'Morgen' : 'In 2 Tagen'} ist Spiel – nur locker (20–30 min), damit die Beine frisch sind.`);
  if (mi && mi.sinceMatch === 1) return easy('Tag nach dem Spiel – lockerer Regenerationslauf (20–30 min).');
  if (deload) return easy('Deload-Woche – nur locker.');
  // Zwischen zwei harten Einheiten (Teamtraining, Spiel, harter Lauf) mindestens ein Ruhetag
  const hard = recentActivities(data, 2).find((a) => ACT[a.type]?.cardio && a.intensity === 'hart');
  if (hard) return easy(`Locker, weil ${activityName(hard)} (hart) ${daysBetween(hard.date, today) === 0 ? 'heute' : 'gestern'} war – zwischen zwei harten Einheiten ein Ruhetag.`);
  const runs = runActivities(data);
  const hardRuns = runs.filter((r) => RUN_INTENSITY[r.runType] === 'hart' && daysBetween(r.date, today) < 7);
  if (hardRuns.length >= goal.hardRuns) return easy(`Diese Woche schon ${hardRuns.length} ${hardRuns.length === 1 ? 'harter Lauf' : 'harte Läufe'} – ${goal.season === 'saison' ? 'in der Saison reicht einer, den Rest erledigen Teamtraining und Spiel' : 'mehr bringt kaum zusätzlichen Nutzen'}. Heute locker.`);
  const cycle = goal.runCycle;
  const nKey = runs.filter((r) => cycle.includes(r.runType)).length;
  const id = cycle[nKey % cycle.length];
  const why = (SPORT_RUN_WHY[id] || 'Intensiver Reiz – du bist ausgeruht genug.').replace('Spielnah:', `Spielnah für ${goal.sportProfile.name}:`);
  return { id, why: `${why}${goal.season === 'saison' ? ' Saison: knackig, aber nicht ausbelasten.' : ''}` };
}

export function buildRunSession(data, { equip, runType }) {
  const { week, deload } = blockInfo(data);
  const dtr = daysToRace(data);
  const taper = dtr !== null && dtr <= 14;
  const auto = autoRunType(data);
  const id = runType && runType !== 'auto' && EX[runType] ? runType : auto.id;
  const ex = EX[id];
  const blocks = [
    { type: 'warmup', title: 'Lauf-Aufwärmen', items: WARMUP.run.map((w) => makeItem(data, EX[w], 0)) },
    { type: 'run', title: 'Laufen', items: [makeItem(data, ex, 0, { note: runType && runType !== 'auto' ? '' : auto.why })] },
  ];
  // Keine Kraftübungen nach dem Lauf – Kraft kommt aus den Ganzkörper-Einheiten des Wochenplans
  blocks.push({ type: 'cooldown', title: 'Cool-down & Beweglichkeit', items: pickStretches(data, blocks, equip, 4).map((c) => stretchItem(data, c)) });
  const leg = legComplaint(data);
  const hardPick = leg && id !== auto.id && RUN_INTENSITY[id] !== 'leicht';
  return applyMuscleCare(data, addRegionWork(data, {
    id: uid(), date: todayISO(), template: 'RUN', title: `Laufeinheit – ${ex.name}`, week, deload,
    source: 'regel', equipment: [...equip], status: 'active', startedAt: Date.now(),
    note: [taper ? `Tapering: noch ${dtr} Tage bis zum Wettkampf – weniger Umfang.` : '', hardPick ? `Achtung: ${leg}` : ''].filter(Boolean).join(' '), blocks,
  }, equip, { full: false }), equip);
}
// Je Station das Original, sonst ein Ersatz mit gleichem Bewegungsmuster (Home-Gym, unterwegs)
const HX_STATIONS = [
  ['hx_skierg', 'hx_band_ski'], ['hx_sled_push', 'hx_push_sub'], ['hx_sled_pull', 'hx_pull_band'], ['hx_bbj'],
  ['hx_row', 'hx_kb_swings'], ['hx_farmers', 'hx_kb_carry'], ['hx_lunges', 'hx_kb_lunges', 'hx_bw_lunges'], ['hx_wallballs', 'hx_thrusters', 'hx_kb_thrusters'],
];

export function buildHyroxSession(data, { equip }) {
  const { week, deload } = blockInfo(data);
  const dtr = daysToRace(data);
  const avail = HX_STATIONS.map((g) => g.find((id) => available(EX[id], equip))).filter(Boolean);
  const rounds = deload || (dtr !== null && dtr <= 7) ? 3 : 4;
  const done = data.sessions.filter((s) => s.template === 'HYX').length;
  const stations = [];
  for (let i = 0; i < avail.length && stations.length < rounds; i++) stations.push(avail[(done * rounds + i) % avail.length]);
  const runItem = makeItem(data, EX.hx_runs, 0);
  runItem.presc = `${stations.length} × 1 km zügig, jeweils vor einer Station`;
  const blocks = [
    { type: 'warmup', title: 'Aufwärmen', items: WARMUP.full.slice(0, 4).map((w) => makeItem(data, EX[w], 0)) },
    { type: 'run', title: 'HYROX-Läufe', items: [runItem] },
    { type: 'conditioning', title: 'Stationen (im Wechsel mit den Läufen)', items: stations.map((id) => makeItem(data, EX[id], 0)) },
  ];
  blocks.push({ type: 'cooldown', title: 'Cool-down & Beweglichkeit', items: pickStretches(data, blocks, equip, 4).map((c) => stretchItem(data, c)) });
  const hx = addRegionWork(data, {
    id: uid(), date: todayISO(), template: 'HYX', title: 'HYROX – Lauf & Stationen', week, deload,
    source: 'regel', equipment: [...equip], status: 'active', startedAt: Date.now(),
    note: [
      `Ablauf: ${stations.map((id, i) => `1 km Lauf → ${EX[id].name}`).join(' → ')}.`,
      dtr !== null && dtr <= 14 ? `Noch ${dtr} Tage bis zum Wettkampf – nicht ausbelasten.` : '',
    ].filter(Boolean).join(' '),
    blocks,
  }, equip, { full: false });
  return applyMuscleCare(data, hx, equip);
}

export const activityName = (a) => (a.fromPlan ? a.note : a.type === 'course' && a.note ? `Kurs „${a.note.split(/[,\n]/)[0].trim()}“` : ACT[a.type]?.name || a.type);
export const activityLoad = (a) => Math.round((Number(a.minutes) || 0) * (INTENSITY[a.intensity] || 5));

export function activitySummary(data, days = 7) {
  const list = recentActivities(data, days);
  return {
    count: list.length,
    minutes: list.reduce((s, a) => s + (Number(a.minutes) || 0), 0),
    cardioMinutes: list.filter((a) => ACT[a.type]?.cardio).reduce((s, a) => s + (Number(a.minutes) || 0), 0),
    load: list.reduce((s, a) => s + activityLoad(a), 0),
    km: Math.round(list.filter((a) => a.type === 'jogging').reduce((s, a) => s + (Number(a.km) || 0), 0) * 10) / 10,
  };
}

// Was bedeuten nachgetragene Trainings für die heutige Einheit? (Interferenz & Ermüdung)
export function activityAdjust(data, focus) {
  const last2 = recentActivities(data, 2);
  const week = recentActivities(data, 7);
  const hardCardio = last2.filter((a) => ACT[a.type]?.cardio && (a.intensity === 'hart' || (a.intensity === 'mittel' && a.minutes >= 45)));
  const weekCardio = week.filter((a) => ACT[a.type]?.cardio && a.intensity !== 'leicht' && Number(a.minutes) >= 20);
  const legs = last2.filter((a) => ACT[a.type]?.legs && a.intensity === 'hart');
  const notes = [];
  // Grund gegen einen Finisher (leer = keiner); steht bei der Finisher-Abfrage, sonst unter „Berücksichtigt“
  let condWhy = '';
  if (hardCardio.length) condWhy = `${activityName(hardCardio[0])} (${hardCardio[0].intensity}) war erst vor Kurzem.`;
  else if (weekCardio.length >= 2) condWhy = `Diese Woche schon ${weekCardio.length}× Ausdauer nachgetragen.`;
  else if (easyCardioDue(data)) condWhy = 'Zuletzt war keine Ausdauer locker, als Nächstes 30–45 min Zone 2.';
  const reducePower = legs.length > 0 && focus !== 'upper';
  if (reducePower) notes.push(`Beine durch ${activityName(legs[0])} vorbelastet – weniger Sprünge, nur mit voller Qualität.`);
  return { dropCond: !!condWhy, condWhy, reducePower, notes };
}

// Sportart-Ziel: Übungsvorlieben, Prioritäten und Sätze der Sportart auf den Slot anwenden.
// prefer gilt in den Sport-Vorlagen, always (z. B. Nordic Curls beim Fußball) in allen Vorlagen.
function sportSlot(goal, tpl, sd) {
  // Zielspezifisch (Laufziele, HYROX): Isolationsplätze tauschen (z. B. Bizeps → Waden) bzw. passendere
  // Übungen zuerst – eigene Übungs-Erinnerung je Ziel
  if (!tpl.sport && !tpl.light) {
    const sw = goal.swap && goal.swap[sd.slot];
    if (sw) return { sd: { ...sd, ...sw, main: false }, tag: `:${goal.id}` };
    const gp = goal.prefer && goal.prefer[sd.slot];
    if (gp) return { sd: { ...sd, prefer: [...new Set([...gp, ...(sd.prefer || [])])] }, tag: `:${goal.id}` };
  }
  const sp = goal.sportProfile;
  if (!sp) return { sd, tag: '' };
  const pre = (tpl.sport && sp.prefer && sp.prefer[sd.slot]) || (sp.always && sp.always[sd.slot]);
  const prio = tpl.sport && !tpl.light && sp.prio && sp.prio[sd.slot];
  const sets = tpl.sport && !tpl.light && sp.sets && sp.sets[sd.slot];
  if (!pre && !prio && !sets) return { sd, tag: '' };
  const keep = !!pre && ['knee_flexion', 'core', 'prev_lower', 'prev_shoulder'].includes(sd.slot);
  return {
    sd: { ...sd, ...(pre ? { prefer: [...new Set([...pre, ...(sd.prefer || [])])] } : {}), ...(prio ? { prio } : {}), ...(sets ? { sets } : {}), ...(keep ? { keep } : {}) },
    tag: pre ? `:${sp.id}` : '', // eigene Übungs-Erinnerung je Sportart
  };
}

// Ausdauerreize der letzten 6 Tage, gezählt wie im Wochen-Check
const recentStimuli = (data) => cardioStimuli(data, todayISO(), 6).length;

// Einheiten, vor denen nach einem Finisher gefragt wird: alle mit Kraftteil. Nicht bei Lauf, HYROX, Regeneration,
// Spielausdauer (Ausdauer ist dort Hauptinhalt) und Aktivierung vor dem Spiel
const asksFinisher = (tpl) => tpl.slots.length > 0 && !tpl.light && !tpl.condMain && tpl.cond !== 'zone2';
const finisherForms = (data, tpl, equip) => {
  const strainIds = strainAvoid(data);
  return COND[tpl.cond || 'short'].map((id) => EX[id]).filter((e) => available(e, equip) && !strainIds.includes(e.id));
};

// Einzige Stelle, die über „Finisher ja/nein“ entscheidet: gilt für den Plan und die Abfrage vor dem Training
export function finisherRule(data, templateId) {
  const tpl = TEMPLATES[templateId];
  const goal = goalOf(data);
  const no = (why) => ({ yes: false, why });
  if (feelOf(data) === 'tired') return no('Du bist heute müde.');
  const act = activityAdjust(data, tpl.focus);
  if (act.dropCond) return no(act.condWhy);
  if (feedbackAdjust(data, templateId).dropCond) return no('Zuletzt lagen viele Sätze unter dem Wdh.-Ziel.');
  const ca = compAdjust(data);
  if (ca.dropCond) return no('Muskelerhalt hat gerade Vorrang.');
  if (!goal.finisher && !ca.addCond) return no(goal.id === 'sport' ? 'Ausdauer kommt aus dem Teamtraining.' : goal.id === 'strength' ? 'Bei deinem Ziel hat Kraft Vorrang.' : 'Ausdauer kommt aus deinen Laufeinheiten.');
  if (!tpl.cond) return no('Im Plan an anderen Tagen vorgesehen.');
  const n = recentStimuli(data);
  return { yes: true, why: n < 2 ? `Erst ${n} von 2 Ausdauerreizen in den letzten 6 Tagen.` : ca.addCond ? 'Hilft, Körperfett zu senken.' : 'Passt zu deinem Ziel.' };
}

// Empfehlung für die Abfrage; null = keine Frage (Einheit ohne Finisher oder keine passende Form möglich)
export function finisherAdvice(data, { templateId, equip }) {
  const tpl = TEMPLATES[templateId];
  if (!asksFinisher(tpl) || !finisherForms(data, tpl, equip).length) return null;
  const rule = finisherRule(data, templateId);
  // Sagt die Regel ja, kann der Finisher noch an der Zeit scheitern
  if (rule.yes && !buildSession(data, { templateId, equip }).blocks.some((b) => b.type === 'conditioning')) {
    return { yes: false, why: `${data.profile.duration} min sind knapp, Kraft geht vor.` };
  }
  return rule;
}

// finisher: true/false = Antwort auf die Abfrage, sonst entscheidet die Regel
export function buildSession(data, { templateId, equip, runType, finisher = null }) {
  if (templateId === 'RUN') return buildRunSession(data, { equip, runType });
  if (templateId === 'HYX') return buildHyroxSession(data, { equip });
  const tpl = TEMPLATES[templateId];
  const { week, deload, block } = blockInfo(data);
  const reentry = !tpl.light && tpl.slots.length > 0 && reentryStep(data) > 0;
  const goal = goalOf(data);
  const rotate = rotatesExercises(goal) && !tpl.light;
  const dtr = daysToRace(data);
  const mi = matchInfo(data);
  const taper = dtr !== null && dtr <= 14;
  // 3× pro Woche dieselbe Region (6 Tage): pro Einheit ca. ¾ der Sätze – mehr Wochenvolumen als bei 2×,
  // aber nicht über ca. 8 Sätze pro Muskel und Einheit
  const vtB = volumeTargets(data);
  const regionFreq = tpl.focus === 'lower' ? vtB.quadrizeps.freq : tpl.focus === 'upper' ? vtB.brust.freq : 0;
  const vf = goal.volume * (taper ? 0.7 : 1) * (regionFreq >= 3 ? 0.75 : 1);
  const actAdj = activityAdjust(data, tpl.focus);
  const fb = feedbackAdjust(data, templateId);
  const feel = feelOf(data);
  if (feel === 'tired') { fb.setDelta = Math.min(fb.setDelta, -1); fb.dropCond = true; fb.notes.push('Heute müde: 1 Satz weniger pro Übung, weniger Sprünge, kein Finisher – Technik sauber, nicht bis ans Limit.'); }
  if (feel === 'fit' && !deload) { fb.mainDelta = Math.max(fb.mainDelta, 1); fb.notes.push('Heute fit: 1 Satz mehr bei den Hauptübungen.'); }
  const ca = compAdjust(data);
  const strainIds = strainAvoid(data);
  const adj = muscleAdjustments(data);
  const adjLeft = { ...adj };
  const used = [];
  const power = []; const strength = [];
  // Auswahl-Reihenfolge: Hauptübungen zuerst, dann nach Priorität – so hat z. B. Liegestütze als Hauptübung
  // Vorrang vor plyometrischen Liegestützen. Angezeigt wird danach wieder in der Reihenfolge der Vorlage.
  const order = tpl.slots.map((sd0, idx) => ({ sd0, idx })).sort((a, b) => (b.sd0.main ? 1 : 0) - (a.sd0.main ? 1 : 0) || (a.sd0.prio || 9) - (b.sd0.prio || 9) || a.idx - b.idx);
  order.forEach(({ sd0, idx }) => {
    const { sd, tag } = sportSlot(goal, tpl, sd0);
    const key = `${templateId}:${idx}${tag}`;
    const ex = pick(data, key, sd, equip, used, { avoid: fb.avoid, pain: [...fb.pain, ...strainIds], vary: fb.vary, rotate, block, strength: goal.id === 'strength' });
    if (!ex) return;
    used.push(ex.id);
    let a = 0;
    const m = ex.prim[0];
    if (m && adjLeft[m] > 0 && ex.cat === 'strength') { a = 1; adjLeft[m] -= 1; }
    let n = tpl.light ? sd.sets : setsFor(sd, week, deload, a);
    if (!tpl.light) {
      // Präventionsübungen (Landung, Außenrotation) bleiben auch bei reduziertem Volumen vollständig
      if (ex.cat === 'strength' && vf !== 1 && !['prev_lower', 'prev_shoulder'].includes(ex.slot)) n = Math.max(2, Math.round(n * vf));
      if ((actAdj.reducePower || feel === 'tired') && ex.cat === 'power') n = Math.max(2, n - 1);
      if (ex.cat === 'strength') n = Math.min(6, Math.max(sd.main ? 2 : 1, n + fb.setDelta + (sd.main ? fb.mainDelta + ca.mainDelta : 0)));
    }
    const heavy = !tpl.light && goal.reps === 'strength' && ex.cat === 'strength' && ex.load === 'kg' && !ISOLATION.includes(ex.slot);
    // Aktivierung vor dem Spiel: wenige Wdh., volle Pausen, keine Ermüdung
    const primeReps = tpl.light && ex.cat === 'power' && ex.reps[1] <= 6 ? { lo: 2, hi: 3, rest: 90 } : {};
    const item = makeItem(data, ex, n, { main: sd.main, deload: deload || fb.deload, reentry, ...(heavy ? { lo: sd.main ? 3 : 5, hi: sd.main ? 6 : 8, rest: sd.main ? 210 : 150 } : {}), ...primeReps });
    item.prio = sd.prio;
    item.slotKey = key;
    // Ersatz nur wegen Zerrung → danach wieder die gewohnte Übung
    if (strainIds.includes(data.slotMemory[key]) && ex.id !== data.slotMemory[key]) item.tempSub = true;
    item.pos = idx;
    capDumbbell(data, ex, item, equip);
    if (sd.keep || ['prev_lower', 'prev_shoulder'].includes(ex.slot)) item.keep = true; // Prävention bleibt auch in Kurzeinheiten
    (ex.cat === 'power' ? power : strength).push(item);
  });
  // Weniger Sätze (Wochen-Check): je 1 Satz pro Übung, zuerst bei den Ergänzungsübungen, Hauptübungen ≥ 2 Sätze
  Object.entries(adj).filter(([, d]) => d < 0).forEach(([m, d]) => {
    let left = -d; let changed = true;
    const own = [...strength].sort((x, y) => (x.main ? 1 : 0) - (y.main ? 1 : 0) || (y.prio || 9) - (x.prio || 9))
      .filter((it) => EX[it.exId]?.cat === 'strength' && EX[it.exId].prim[0] === m && !it.keep);
    while (left > 0 && changed) {
      changed = false;
      for (const it of own) { if (left > 0 && it.sets.length > (it.main ? 2 : 1)) { it.sets.pop(); left -= 1; changed = true; } }
    }
  });
  // Wochen-Obergrenze je Muskel (Zielbereich nach Häufigkeit): Würde diese Einheit einen Muskel in den letzten
  // 7 Tagen über das Maximum heben, fallen zuerst Ergänzungssätze weg (Hauptübungen behalten ≥ 2 Sätze)
  if (goal.volumeFocus && !tpl.light && !deload) {
    const recent = weeklyVolume(data, 7);
    const sessVol = () => {
      const v = {};
      strength.forEach((it) => {
        const e = EX[it.exId]; if (!e || e.cat !== 'strength') return;
        e.prim.forEach((mm) => { v[mm] = (v[mm] || 0) + it.sets.length; });
        e.sec.forEach((mm) => { v[mm] = (v[mm] || 0) + it.sets.length * 0.5; });
      });
      return v;
    };
    for (let guard = 40; guard > 0; guard--) {
      const sv = sessVol();
      const over = Object.keys(sv).find((mm) => vtB[mm] && recent[mm] + sv[mm] > vtB[mm].max + 1);
      if (!over) break;
      const cand = strength.filter((it) => EX[it.exId]?.cat === 'strength' && EX[it.exId].prim.includes(over) && !it.keep && it.sets.length > (it.main ? 2 : 1))
        .sort((x, y) => (x.main ? 1 : 0) - (y.main ? 1 : 0) || (y.prio || 9) - (x.prio || 9))[0];
      if (!cand) break;
      cand.sets.pop();
    }
  }
  // Keine Übung mit nur 1 Satz (Umbau und Aufwärmen lohnen sich nicht): Der Satz geht an eine andere Übung
  // für denselben Muskel (höchstens 5 Sätze), sonst fällt die Übung weg. Prävention (keep) bleibt unberührt.
  for (const it of [...strength]) {
    const ex = EX[it.exId];
    if (!ex || ex.cat !== 'strength' || it.keep || it.sets.length !== 1) continue;
    const m = ex.prim[0];
    const mate = strength.filter((o) => o !== it && EX[o.exId]?.cat === 'strength' && EX[o.exId].prim[0] === m && o.sets.length >= 2 && o.sets.length < 5)
      .sort((x, y) => (x.main ? 1 : 0) - (y.main ? 1 : 0) || x.sets.length - y.sets.length)[0];
    if (mate) mate.sets.push({ ...mate.sets[mate.sets.length - 1], done: false });
    strength.splice(strength.indexOf(it), 1);
  }
  if (reentry) [...power, ...strength].forEach((it) => it.sets.splice(REENTRY_SETS));
  [power, strength].forEach((arr) => { arr.sort((a, b) => a.pos - b.pos); arr.forEach((it) => delete it.pos); });

  const blocks = [];
  blocks.push({ type: 'warmup', title: 'Aufwärmen & Mobilität', items: mobilityBlock('warmup', tpl.focus, equip, false, data.profile.duration <= 30).map((id) => makeItem(data, EX[id], 0)) });
  if (power.length) blocks.push({ type: 'power', title: tpl.light ? 'Aktivierung – Sprünge & Antritte' : tpl.sport ? 'Speed, Sprung & Richtungswechsel' : 'Schnellkraft', items: power });
  const strengthBlock = strength.length ? { type: 'strength', title: tpl.sport ? 'Kraft & Prävention' : 'Kraft & Muskelaufbau', items: strength } : null;
  // Spielausdauer (condMain) ist Hauptinhalt und kommt vor den Kraft-/Präventionsübungen:
  // Sprints nie mit ermüdeten Beinbeugern (z. B. nach Nordic Curls)
  if (strengthBlock && !tpl.condMain) blocks.push(strengthBlock);
  const matchDay = mi && (mi.toMatch === 0 || mi.sinceMatch === 0);
  const asked = asksFinisher(tpl);
  const forced = asked && finisher === true;
  const withCond = asked ? finisher ?? finisherRule(data, templateId).yes
    : tpl.cond === 'zone2' ? !(matchDay && templateId === 'REG')
      : tpl.condMain && !(actAdj.dropCond || fb.dropCond || ca.dropCond);
  if (withCond) {
    // Finisher wechselt (bei Zielen mit Abwechslung) reihum zwischen den drei passendsten Formen
    const cands = finisherForms(data, tpl, equip);
    const prevCond = rotate && asked ? data.sessions.filter((s) => s.template === templateId && s.blocks.some((b) => b.type === 'conditioning')).length : 0;
    const c = cands.length ? cands[prevCond % Math.min(ROTATE_TOP, cands.length)] : null;
    if (c) blocks.push({ type: 'conditioning', title: tpl.cond === 'zone2' ? 'Ausdauer – locker' : tpl.condMain ? 'Spielausdauer – wiederholte Sprints' : 'Ausdauer-Finisher', items: [makeItem(data, c, 0)] });
  }
  if (strengthBlock && tpl.condMain) blocks.push(strengthBlock);
  blocks.push({ type: 'cooldown', title: 'Cool-down & Beweglichkeit', items: pickStretches(data, blocks, equip, data.profile.duration <= 30 ? 2 : tpl.longCooldown ? 6 : 3).map((id) => stretchItem(data, id)) });

  // Regenerationstag (keine Kraftübungen): Hinweise zu Finisher/Sprüngen und Saisonphase passen nicht
  const plain = !tpl.slots.length;
  const session = {
    id: uid(), date: todayISO(), template: templateId, title: tpl.name, week, deload, ...(reentry ? { reentry } : {}),
    source: 'regel', equipment: [...equip], status: 'active', startedAt: Date.now(),
    note: [
      taper ? `Tapering: noch ${dtr} Tage bis zum Wettkampf – weniger Volumen.` : '',
      matchDay && templateId === 'REG' ? 'Spieltag: nur Mobilität.' : '',
      tpl.light ? 'Aktivierung: kurz und explosiv, volle Pausen, nichts bis zur Ermüdung.' : '',
      reentry ? reentryNote(reentryStep(data)) : '',
      deload && !tpl.light && !plain ? 'Deload-Woche: weniger Sätze, −10 % Gewicht.' : '',
      mi && mi.toMatch != null && mi.toMatch >= 2 && !matchDay ? `Nächstes Spiel in ${mi.toMatch} Tagen.` : '',
    ].filter(Boolean).join(' '),
    blocks,
  };
  addRegionWork(data, session, equip, { full: !tpl.light });
  applyMuscleCare(data, session, equip);
  // Zone-2-Teil der Regeneration und Spielausdauer sind Hauptinhalt und werden nicht gestrichen
  // Ziele mit Finisher: Fehlen diese Woche noch Ausdauerreize (Ziel 2), bleibt ein kurzer Finisher auch bei
  // knapper Zeit – dafür fällt eher eine Ergänzungsübung weg
  const keepShort = !!goal.finisher && recentStimuli(data) < 2 && data.profile.duration >= 45;
  fitDuration(session, data.profile.duration, equip, !!tpl.condMain || tpl.cond === 'zone2', goal.reps !== 'strength' && !tpl.light, keepShort, forced);
  // Dehnungen erst jetzt endgültig wählen – passend zu den Übungen, die nach dem Kürzen übrig sind
  refreshStretches(data, session, equip);
  return session;
}

// Gegenspieler-Supersätze (nur Oberkörper, nie Beine/Sprünge): Drücken + Ziehen im Wechsel erhält die
// Trainingslast bei deutlich kürzerer Dauer (Robbins 2010; Zhang et al. 2025)
const SS_PAIRS = [['hpush', 'hpull'], ['vpush', 'vpull'], ['biceps', 'triceps']];
function makeSupersets(session, over) {
  const sb = session.blocks.find((b) => b.type === 'strength');
  if (!sb) return 0;
  let n = 0;
  for (const [a, b] of SS_PAIRS) {
    if (!over()) break;
    const A = sb.items.find((i) => !i.ss && EX[i.exId]?.slot === a);
    const B = sb.items.find((i) => !i.ss && EX[i.exId]?.slot === b);
    if (!A || !B) continue;
    const L = 'ABC'[n++];
    A.ss = `${L}1`; B.ss = `${L}2`;
    A.rest = B.rest = ISOLATION.includes(a) && ISOLATION.includes(b) ? 60 : 90; // Grundübungen 90 s, Isolation 60 s
    sb.items.splice(sb.items.indexOf(B), 1);
    sb.items.splice(sb.items.indexOf(A) + 1, 0, B);
  }
  return n;
}

// Kürzt nach Priorität, bis die Einheit in die gewünschte Zeit passt. Bei Hypertrophie-Zielen zuerst
// Supersätze statt Übungen zu streichen. forced = Finisher ausdrücklich gewünscht, wird nie gestrichen.
function fitDuration(session, minutes, equip, keepCond = false, superset = false, keepShort = false, forced = false) {
  const strength = session.blocks.find((b) => b.type === 'strength');
  const power = session.blocks.find((b) => b.type === 'power');
  const items = () => [...(strength ? strength.items : []), ...(power ? power.items : [])].reverse();
  const drop = (it) => {
    for (const b of [strength, power]) if (b && b.items.includes(it)) b.items.splice(b.items.indexOf(it), 1);
    // Fällt eine Supersatz-Übung weg, wird der Partner wieder ein normaler Satz mit normaler Pause
    const p = it.ss && strength && strength.items.find((x) => x.ss && x.ss[0] === it.ss[0]);
    if (p) { delete p.ss; p.rest = defaultRest(EX[p.exId], p.main); }
  };
  const over = () => estimateMinutes(session) > minutes;
  const cond = session.blocks.find((b) => b.type === 'conditioning');
  // 1. Lange Intervalle -> kurze Intervalle
  if (cond && !keepCond && over() && condKind(cond.items[0].exId) !== 'short') {
    const c = COND.short.map((id) => EX[id]).find((e) => available(e, equip));
    if (c) cond.items = [makeItem({ sessions: [], bodyweight: [], profile: {} }, c, 0)];
  }
  if (superset && over() && makeSupersets(session, over)) {
    session.note = [session.note, 'Zeit knapp: Drücken und Ziehen als Supersätze (A1/A2) – spart Zeit ohne Nachteil für den Muskelaufbau.'].filter(Boolean).join(' ');
  }
  let guard = 60;
  while (over() && guard-- > 0) {
    // Prävention (keep) wird nicht gestrichen, höchstens gekürzt
    const p3 = items().find((it) => it.prio === 3 && !it.keep);
    if (p3) { drop(p3); continue; }
    const big2 = items().find((it) => it.prio === 2 && it.sets.length > 2);
    if (big2) { big2.sets.pop(); continue; }
    const c = session.blocks.find((b) => b.type === 'conditioning');
    if (c && minutes < 60 && !keepCond && !keepShort && !forced) { session.blocks.splice(session.blocks.indexOf(c), 1); continue; }
    const big1 = items().find((it) => it.prio === 1 && !it.main && it.sets.length > 2);
    if (big1) { big1.sets.pop(); continue; }
    const p2 = items().find((it) => it.prio === 2 && !it.keep);
    if (p2) { drop(p2); continue; }
    const main3 = items().find((it) => it.main && it.sets.length > 3);
    if (main3) { main3.sets.pop(); continue; }
    // Immer noch zu lang: eine Dehn- bzw. Aufwärmübung weniger (mindestens 2 bzw. 3 bleiben)
    const cool = session.blocks.find((b) => b.type === 'cooldown');
    if (cool && cool.items.length > 2) {
      // zuerst eine Regel-Dehnung (mindestens eine bleibt), Dehnungen wegen Beschwerden zuletzt
      const auto = cool.items.filter((i) => i.coolAuto);
      cool.items.splice(auto.length > 1 ? cool.items.lastIndexOf(auto[auto.length - 1]) : cool.items.length - 1, 1);
      continue;
    }
    const warm = session.blocks.find((b) => b.type === 'warmup');
    if (warm && warm.items.length > 3) { warm.items.pop(); continue; }
    const c2 = session.blocks.find((b) => b.type === 'conditioning');
    if (c2 && keepShort && !forced && minutes < 60) { session.blocks.splice(session.blocks.indexOf(c2), 1); continue; }
    break;
  }
  // Sehr wenig Zeit (z. B. 30 min): Kurzeinheit – höchstens eine Schnellkraftübung, Hauptübungen mit
  // weniger Sätzen, Ergänzungsübungen fallen weg, Hauptübungen bleiben
  let cut = false;
  guard = 60;
  while (minutes <= 30 && estimateMinutes(session) > minutes + 3 && guard-- > 0) {
    cut = true;
    if (power && power.items.length > 1) { drop(power.items[power.items.length - 1]); continue; }
    const pw = power && power.items.find((it) => it.sets.length > 2);
    if (pw) { pw.sets.pop(); continue; }
    const mainBig = items().find((it) => it.main && it.sets.length > 3);
    if (mainBig) { mainBig.sets.pop(); continue; }
    const extra = items().find((it) => !it.main && !it.keep && (!power || !power.items.includes(it)));
    if (extra) { drop(extra); continue; }
    const keepBig = items().find((it) => it.keep && it.sets.length > 2);
    if (keepBig) { keepBig.sets.pop(); continue; }
    if (power && power.items.length) { drop(power.items[0]); continue; }
    const main = items().find((it) => it.main && it.sets.length > 2);
    if (main) { main.sets.pop(); continue; }
    break;
  }
  if (cut) session.note = [session.note, 'Kurzeinheit: nur das Wichtigste – Hauptübungen zuerst, Ergänzungen fallen heute weg.'].filter(Boolean).join(' ');
  for (const b of [strength, power]) if (b && !b.items.length) session.blocks.splice(session.blocks.indexOf(b), 1);
}

export function rememberSlots(data, session) {
  // slotSince: seit welchem Block (b) bzw. Datum (d) die Übung im Plan ist – für Blockwechsel und Stagnation
  data.slotSince = data.slotSince || {};
  const { block } = blockInfo(data, session.date);
  for (const b of session.blocks) for (const it of b.items) {
    if (!it.slotKey || it.tempSub) continue;
    const prev = data.slotMemory[it.slotKey];
    if (prev !== it.exId) data.slotSince[it.slotKey] = { b: block, d: session.date };
    else if (!data.slotSince[it.slotKey]) data.slotSince[it.slotKey] = { b: block, d: '' };
    data.slotMemory[it.slotKey] = it.exId;
  }
}

// ---------- Daten für Diagramme ----------
export function bodyweightSeries(data) {
  const pts = [...data.bodyweight].sort((a, b) => a.date.localeCompare(b.date));
  return pts.map((p) => {
    const win = pts.filter((q) => { const d = daysBetween(q.date, p.date); return d >= 0 && d < 7; });
    const avg = win.reduce((s, q) => s + q.kg, 0) / win.length;
    return { date: p.date, kg: p.kg, avg: Math.round(avg * 10) / 10 };
  });
}

export function exerciseSeries(data, exId) {
  const ex = EX[exId];
  return performances(data, exId).reverse().map((p) => {
    let best = { w: 0, r: 0, e: 0 };
    for (const s of p.sets) {
      const e = e1rm(loadOf(data, ex, s.w, p.date), s.r);
      if (e > best.e) best = { w: s.w, r: s.r, e };
    }
    return { date: p.date, e1rm: Math.round(best.e * 10) / 10, w: best.w, r: best.r, bw: ex.load === 'bw', deload: p.deload };
  });
}

export function trackedExercises(data) {
  const seen = new Map();
  for (const s of data.sessions) for (const b of s.blocks) for (const it of b.items) {
    const ex = EX[it.exId];
    if (ex && ex.cat === 'strength' && ex.slot !== 'rehab' && (it.sets || []).some((x) => x.done && Number(x.r) > 0)) seen.set(ex.id, (seen.get(ex.id) || 0) + 1);
  }
  const MAIN = ['squat', 'hinge', 'hpush', 'vpull', 'vpush', 'hpull', 'lunge'];
  const rank = (id) => { const i = MAIN.indexOf(EX[id].slot); return i < 0 ? 99 : i; };
  return [...seen.entries()].sort((a, b) => rank(a[0]) - rank(b[0]) || b[1] - a[1]).map(([id]) => EX[id]);
}

// ---------- Wochen-Check ohne KI ----------
// Wertet die letzten 7–14 Tage nach festen Regeln aus und liefert dieselbe Struktur wie der Claude-Check
// (Sätze pro Muskel ±, Deload, Fokus, Tipps) plus Befunde. Die Anpassungen gelten für alle neuen Einheiten.
const pct = (a, b) => (b ? Math.round(((a - b) / b) * 1000) / 10 : 0);
const median = (arr) => { const v = [...arr].sort((a, b) => a - b); const n = v.length; return n % 2 ? v[(n - 1) / 2] : (v[n / 2 - 1] + v[n / 2]) / 2; };
const fmt1 = (v) => String(Math.round(v * 10) / 10).replace('.', ',');
// Ausdauerreize der letzten 7 Tage: erledigte Finisher-/Zone-2-Blöcke aus dem Plan sowie Läufe und nachgetragene
// Ausdauer mit erfasster Dauer (mittel/hart ab 20 min, leicht ab 30 min). Beim Finisher zählt die eingetragene
// Zeit (Intervalle ab 10 min, Zone 2 ab 20 min); ohne Eintrag die geplante Dauer (ca. 12–30 min). Sprünge,
// Slams und Würfe stehen im Schnellkraft-Block und zählen nicht.
export function cardioStimuli(data, date = todayISO(), days = 7) {
  const out = [];
  const did = (i) => i.done || condLog(i).min > 0 || (i.sets || []).some((x) => x.done);
  data.sessions.filter((s) => { const d = daysBetween(s.date, date); return d >= 0 && d < days; }).forEach((s) => s.blocks
    .filter((b) => b.type === 'conditioning' && b.items.some(did))
    .forEach((b) => {
      const it = b.items.find(did);
      const easy = b.items.some((i) => COND.zone2.includes(i.exId));
      const logged = b.items.reduce((m, i) => m + condLog(i).min, 0);
      const meters = b.items.reduce((m, i) => m + condLog(i).m, 0);
      if (logged > 0 && logged < (easy ? 20 : 10)) return;
      out.push({
        date: s.date, name: EX[it.exId]?.name || it.exId, kind: easy ? 'easy' : 'hard',
        min: logged || b.items.reduce((m, i) => m + (i.exId.startsWith('hx_') ? 5 : COND_MIN[condKind(i.exId)]), 0), plan: true,
        ...(logged ? { logged: true } : {}), ...(meters ? { m: meters } : {}),
      });
    }));
  recentActivities(data, days, date).filter((a) => ACT[a.type]?.cardio && Number(a.minutes) >= (a.intensity === 'leicht' ? 30 : 20))
    .forEach((a) => out.push({ date: a.date, name: activityName(a), kind: a.intensity === 'leicht' ? 'easy' : a.intensity === 'hart' ? 'hard' : 'mid', min: Number(a.minutes) }));
  return out.sort((a, b) => (a.date < b.date ? -1 : 1));
}

export function ruleReview(data, date = todayISO()) {
  const goal = goalOf(data);
  const rot = rotationFor(data);
  const findings = []; const tips = []; const volumeAdjust = [];
  const add = (kind, text) => findings.push({ kind, text });
  const age = (d) => daysBetween(d, date);
  const sess7 = data.sessions.filter((s) => age(s.date) >= 0 && age(s.date) < 7);
  const sess14 = data.sessions.filter((s) => age(s.date) >= 0 && age(s.date) < 14);
  const acts7 = (data.activities || []).filter((a) => age(a.date) >= 0 && age(a.date) < 7);
  const acts14 = (data.activities || []).filter((a) => age(a.date) >= 0 && age(a.date) < 14);
  const { deload, deloadNext } = blockInfo(data, date);
  // Trainingspause (≥ 7 Tage ohne Einheit oder nachgetragenes Training), die ins 14-Tage-Fenster reicht: Der
  // Mittelwert würde das Volumen sonst halbieren. Bewertet wird nur die Zeit nach der Pause (ab einer vollen
  // Woche), und es gibt keine Satz-Erhöhung – nach einer Pause erst wieder ins gewohnte Volumen finden.
  const trainAges = new Set([...data.sessions.map((s) => s.date), ...(data.activities || []).map((a) => a.date)].map(age).filter((a) => a >= 0 && a < 28));
  let pause = null; let run = 0;
  for (let a = 27; a >= 0; a--) {
    if (!trainAges.has(a)) { run += 1; continue; }
    if (run >= 7 && a + 1 <= 13) pause = { from: a + run, to: a + 1, after: a + 1 };
    run = 0;
  }
  if (run >= 7) pause = { from: run - 1, to: 0, after: 0 }; // Pause dauert noch an
  const dm = (n) => { const iso = plusDays(date, -n); return `${iso.slice(8, 10)}.${iso.slice(5, 7)}.`; };
  const pauseText = pause ? `Trainingspause ${dm(pause.from)}–${dm(pause.to)}` : '';
  // Deload-Einheiten im Fenster zählen weder als Leistungsabfall noch als Volumen-Defizit
  const deloadIn7 = sess7.some((s) => s.deload); const deloadIn14 = sess14.some((s) => s.deload);
  // Wettkampf: Tapering in den letzten 14 Tagen, danach 1–2 Wochen Regeneration
  const dtr = goal.race ? daysToRace(data, date) : null;
  const sinceRace = goal.race && data.profile.goalDate && dtr === null ? daysBetween(data.profile.goalDate, date) : null;
  const taper = dtr !== null && dtr <= 14;
  const postRace = sinceRace !== null && sinceRace >= 0 && sinceRace <= 14;

  // 1. Regelmäßigkeit: nachgetragene Trainings (HIIT, Yoga, Padel …) zählen als Einheiten mit
  const planned = data.profile.days;
  const total7 = sess7.length + acts7.length;
  const regular = sess14.length + acts14.length >= Math.round(planned * 2 * 0.75);
  // Mehr Sätze pro Muskel nur, wenn die Kraft-Einheiten selbst regelmäßig stattfinden
  // (nachgetragenes Krafttraining zählt mit, auch ohne eingetragene Sätze)
  // Kraft-Einheiten: ohne Lauf-, Regenerations- und Aktivierungseinheiten (die bringen keine Sätze)
  const isStrength = (s) => isStrengthTpl(s.template) && (s.logged || doneShare(s) > 0);
  const plannedStrength = rot.filter(isStrengthTpl).length;
  const planRegular = plannedStrength > 0 && sess14.filter(isStrength).length >= Math.round(plannedStrength * 2 * 0.75);
  // Weniger als 2/3 der geplanten Kraft-Einheiten in 7 Tagen: Das Defizit kommt von ausgefallenen Einheiten
  const lowAttendance = plannedStrength > 0 && sess7.filter(isStrength).length < plannedStrength * 2 / 3;
  const plan7 = sess7.filter((s) => !s.logged).length;
  const logged7 = total7 - plan7;
  const unitsText = `${total7} von ${planned} Einheiten diese Woche${logged7 ? ` (${plan7} Plan, ${logged7} nachgetragen)` : ''}.`;
  const strengthPause = plannedStrength > 0 && reentryStep(data, date) > 0;
  add(total7 >= planned ? 'good' : total7 >= planned - 1 ? 'info' : 'warn', unitsText);
  if (!regular && !pause && !strengthPause && !postRace) tips.push(`Regelmäßigkeit vor Umfang: Versuch, die ${planned} Einheiten pro Woche einzuhalten – sonst lieber Tage reduzieren (Mehr → Profil).`);

  // Rückmeldungen der letzten Einheiten (Anstrengung aus den Wdh.) und Beschwerden der letzten 2 Wochen
  // Wiedereinstieg fällig bzw. letzte Rückkehr nach ≥ 10 Tagen ohne Kraft-Einheit: Ermüdungszeichen von vorher sind überholt
  const gap = strengthGap(data, date);
  const reentry = strengthPause ? reentryStep(data, date) : 0;
  const lastReturn = returnDates(data, date).pop() || '';
  const efforts = data.sessions.filter((s) => age(s.date) >= 0 && age(s.date) < 14 && s.date >= lastReturn && !['RUN', 'REG', 'PRIME'].includes(s.template)).slice(-4).map(effortOf);
  const rated = efforts.filter(Boolean);
  const complaints = sess14.some((s) => s.feedback && ((s.feedback.pain || []).length || (s.feedback.strain || []).length))
    || painFocus(data, date).some((f) => !f.permanent) || strainFocus(data, date).some((f) => f.phase < 3);
  const feedbackOk = rated.length > 0 && !rated.includes('too_hard') && !complaints;

  // 2. Sätze pro Muskel (Mittel der letzten 2 Wochen), nur bei Zielen mit Volumen-Fokus.
  // Mehr Sätze bei regelmäßigem Training – oder wenn ein Muskel 2 Wochen in Folge unter Ziel liegt und die
  // Rückmeldungen passen (keine Überlastung, keine Beschwerden): dann mehr Sätze pro Einheit, auch wenn
  // Einheiten ausfallen. Unter 5 Sätzen +4 (Dosis-Wirkung: Schoenfeld et al. 2017).
  // Zielbereich je Muskel aus der Häufigkeit im Wochenplan (volumeTargets): unter dem Minimum +2, über dem
  // Maximum −2. Sind die Einheiten zeitlich schon voll, gibt es mehr Sätze nur, wenn in derselben Region
  // gleichzeitig Sätze wegfallen (Umverteilung) – sonst der Hinweis auf längere Einheiten oder einen Tag mehr.
  const vol = weeklyVolume(data, 14, date);
  const vol1 = weeklyVolume(data, 7, date); const vol2 = weeklyVolume(data, 7, plusDays(date, -7));
  const vt = volumeTargets(data);
  const timed = sess14.filter((s) => !s.logged && s.estMin && !['RUN', 'REG', 'HYX', 'PRIME'].includes(s.template)).slice(-4);
  const full = timed.length >= 2 && timed.reduce((a, s) => a + s.estMin, 0) / timed.length >= data.profile.duration - 3;
  // Vorherige Anpassung: liegt ein Muskel trotz ±2 aus einem früheren Check (≥ 5 Tage her) noch außerhalb, ±4
  const prevAdj = (data.coach && data.coach.volumeAdjust) || [];
  const prevAge = data.coach ? age(data.coach.date) : 99;
  const escalate = (m, sign) => { const pa = prevAdj.find((x) => x.muscle === m); return !!pa && Math.sign(pa.delta) === sign && (Math.abs(pa.delta) >= 4 || prevAge >= 5); };
  // Nach einer Pause (ab einer vollen Woche Training danach): Erhöhung wieder erlaubt, wenn seit der Pause
  // ≥ 3 Kraft-Einheiten liefen, das geschätzte 1RM bei ≥ 2 Hauptübungen wieder auf Vor-Pausen-Niveau liegt
  // (1 % Toleranz) und keine Einheit zu schwer war. Bis ca. 3 Wochen Pause geht kaum Maximalkraft verloren
  // (Bosquet et al. 2013) – eine starre Sperre würde Fortschritt verschenken.
  let pauseBack = false;
  if (pause && pause.after >= 7) {
    const post = data.sessions.filter((s) => age(s.date) >= 0 && age(s.date) < pause.to && !s.logged && isStrength(s));
    const mains = [...new Set(post.flatMap((s) => s.blocks.flatMap((b) => b.items.filter((it) => it.main && EX[it.exId]?.cat === 'strength').map((it) => it.exId))))];
    const back = mains.filter((id) => {
      const ser = exerciseSeries(data, id);
      const pre = ser.filter((p) => age(p.date) > pause.from && !p.deload).pop();
      const after = ser.filter((p) => age(p.date) >= 0 && age(p.date) < pause.to);
      return !!pre && after.length > 0 && Math.max(...after.map((p) => p.e1rm)) >= pre.e1rm * 0.99;
    });
    pauseBack = post.length >= 3 && back.length >= 2 && !post.some((s) => effortOf(s) === 'too_hard');
  }
  // Letzte Woche (7 Tage, höchstens 4 Wochen her), in der alle geplanten Kraft-Einheiten vollständig liefen: Sie
  // trennt echte Lücken im Plan von verpassten Trainings. Deload und Wiedereinstieg zählen nicht.
  let fullVol = null;
  for (let k = 0; k <= 21 && plannedStrength && !fullVol; k++) {
    const wk = data.sessions.filter((s) => age(s.date) >= k && age(s.date) < k + 7 && isStrength(s));
    if (wk.some((s) => s.deload || s.reentry)) continue;
    if (wk.filter((s) => !s.logged && unitsOf(s) >= 0.9).length >= plannedStrength) fullVol = weeklyVolume(data, 7, plusDays(date, -k));
  }
  if (reentry) add('info', reentry === 1 ? `Letzte Kraft-Einheit vor ${gap} Tagen: Die nächsten 2 sind ein Wiedereinstieg.` : 'Wiedereinstieg: 1 von 2 Kraft-Einheiten geschafft.');
  if (goal.volumeFocus && sess14.length >= 2 && (deload || deloadIn7)) {
    add('info', 'Deload: Das Volumen ist bewusst reduziert und wird nach der Deload-Woche wieder bewertet.');
  } else if (goal.volumeFocus && sess14.length >= 2 && pause && pause.after < 7) {
    add('info', `${pauseText}: Das Wochenvolumen wird erst wieder bewertet, wenn seit der Pause eine volle Woche trainiert ist – bis dahin keine Satz-Erhöhung.`);
  } else if (goal.volumeFocus && sess14.length >= 2) {
    if (pause) add('info', pauseBack ? `${pauseText}: Leistung wieder auf dem Stand von vor der Pause – Sätze dürfen wieder steigen (Volumen aus den letzten 7 Tagen).` : `${pauseText}: Volumen nur aus den letzten 7 Tagen bewertet, noch keine Satz-Erhöhung.`);
    // Nach einer Pause oder einer Deload-Woche nur die letzten 7 Tage werten
    const recentOnly = !!pause || deloadIn14;
    const low = []; const high = [];
    ['brust', 'ruecken', 'schultern', 'quadrizeps', 'beinbeuger', 'gesaess', 'bizeps', 'trizeps'].forEach((m) => {
      const v = recentOnly ? vol1[m] : vol[m] / 2;
      const { min, max, freq } = vt[m];
      // in beiden Wochen trainiert, aber jeweils unter Ziel (ein ganz ausgelassener Muskel braucht Einheiten, nicht mehr Sätze)
      if (v < min - 1) low.push({ m, v, min, max, freq, twoWeeks: !recentOnly && vol1[m] > 0 && vol2[m] > 0 && vol1[m] < min && vol2[m] < min });
      if (v > max + 1) high.push({ m, v, max, freq });
    });
    // Bei ausgefallenen Einheiten keine Erhöhung: fehlende Muskeln werden vorgezogen (s. u.), mehr Sätze für
    // schon trainierte Muskeln verlängern nur die Einheiten (Frequenz zweitrangig: Schoenfeld et al. 2019)
    // Maßstab ist die letzte vollständige Woche: dort unter 50 % des Minimums → Lücke im Plan, +2 auch bei
    // Ausfällen (Schoenfeld et al. 2017); dort im Ziel → nur verpasste Einheiten, keine Sätze ergänzen
    const planGap = (x) => !!fullVol && fullVol[x.m] < x.min * 0.5;
    const missedOnly = (x) => !!fullVol && fullVol[x.m] >= x.min;
    const usual = (x) => !lowAttendance && !missedOnly(x) && (planRegular || pauseBack || (feedbackOk && x.twoWeeks));
    const wanted = deload || reentry || (pause && !pauseBack) ? [] : low.filter((x) => planGap(x) || usual(x));
    const freed = new Set(high.map((x) => muscleRegion(x.m)));
    const raise = wanted.filter((x) => !full || freed.has(muscleRegion(x.m)));
    const noTime = wanted.filter((x) => !raise.includes(x));
    const perWeek = (f) => (f ? `${f}× pro Woche` : 'deinem Plan');
    raise.slice(0, 4).forEach((x) => {
      const { m, v, min, max, freq, twoWeeks } = x;
      if (!usual(x)) {
        volumeAdjust.push({ muscle: m, delta: 2, reason: `Auch in der letzten vollständigen Woche nur ${fmt1(fullVol[m])} Sätze (Ziel ${min}–${max}) – Lücke im Plan, nicht durch Ausfälle.` });
        return;
      }
      const big = (v < 5 && feedbackOk && twoWeeks) || (escalate(m, 1) && feedbackOk);
      volumeAdjust.push({
        muscle: m, delta: big ? 4 : 2,
        reason: `Ø ${fmt1(v)} Sätze/Woche – Ziel ${min}–${max} bei ${perWeek(freq)}.${escalate(m, 1) ? ' Schon zuletzt erhöht und noch darunter.' : ''}${planRegular ? '' : pauseBack ? ' Leistung nach der Pause wieder da.' : ' Rückmeldungen passen: mehr Sätze pro Einheit, auch wenn mal eine ausfällt.'}`,
      });
    });
    high.forEach(({ m, v, max, freq }) => volumeAdjust.push({ muscle: m, delta: escalate(m, -1) ? -4 : -2, reason: `Ø ${fmt1(v)} Sätze/Woche – bei ${perWeek(freq)} bringen mehr als ${max} kaum mehr (über 8 pro Einheit) und kosten Erholung.${escalate(m, -1) ? ' Trotz Reduktion noch darüber.' : ''}` }));
    // Viele Muskeln betroffen → eine kurze Meldung statt einer langen Liste
    const list = (arr, f) => (arr.length > 3 ? `${arr.length} von 8 Muskeln, u. a. ${[...arr].sort((a, b) => a.v - b.v).slice(0, 3).map(f).join(', ')}` : arr.map(f).join(', '));
    if (low.length) add(raise.length ? 'warn' : 'info', `Unter dem Zielvolumen: ${list(low, (x) => `${MUSCLES[x.m]} ${fmt1(x.v)} (Ziel ${x.min}–${x.max})`)} Sätze/Woche${!raise.length && !deload && (lowAttendance || low.every(missedOnly)) ? ' – vor allem durch ausgefallene Einheiten, daher keine zusätzlichen Sätze' : ''}.`);
    if (high.length) add('info', `Mehr als sinnvoll: ${high.map((x) => `${MUSCLES[x.m]} ${fmt1(x.v)} (bis ${x.max})`).join(', ')} Sätze/Woche – weniger Sätze, die Zeit geht an andere Übungen.`);
    if (noTime.length) {
      add('info', `${noTime.length > 3 ? `Bei ${noTime.length} Muskeln passen mehr Sätze` : `${noTime.map((x) => MUSCLES[x.m]).join(', ')}: mehr Sätze passen`} nicht in deine ${data.profile.duration} Minuten.${data.profile.days <= 2 ? ' Mit 2 Tagen sind etwa 6–8 Sätze pro Muskel realistisch – wirksam, aber unter dem Optimum.' : ''}`);
      tips.push(`Für mehr Volumen: Einheiten länger planen (z. B. ${data.profile.duration + 15} min) oder einen Trainingstag mehr (Mehr → Profil).`);
    }
    if (!low.length && !high.length) add('good', 'Alle großen Muskeln im Zielbereich für deine Trainingshäufigkeit.');
  }

  // 2b. Große Muskelgruppen seit ≥ 10 Tagen ohne Satz (bei ausgefallenen Einheiten) → als Nächstes nachholen;
  // die Empfehlung für heute zieht die Region vor
  const lastHit = {};
  data.sessions.forEach((s) => {
    const d = age(s.date);
    if (d < 0) return;
    s.blocks.forEach((b) => b.items.forEach((it) => {
      const ex = EX[it.exId];
      if (!ex || ex.cat !== 'strength' || !(it.sets || []).some((x) => x.done)) return;
      ex.prim.forEach((m) => { if (lastHit[m] == null || d < lastHit[m]) lastHit[m] = d; });
    }));
  });
  const stale = goal.volumeFocus && lowAttendance && !reentry && data.sessions.length ? ['brust', 'ruecken', 'schultern', 'quadrizeps', 'beinbeuger', 'gesaess'].filter((m) => (lastHit[m] ?? 99) >= 10) : [];
  const staleRegion = !stale.length ? '' : stale.every((m) => LOWER_M.includes(m)) ? 'Unterkörper' : stale.some((m) => LOWER_M.includes(m)) ? 'Ganzkörper' : 'Oberkörper';
  if (stale.length) add('warn', `Seit mindestens 10 Tagen ohne Satz: ${stale.map((m) => MUSCLES[m]).join(', ')} – als Nächstes ${staleRegion}, die Empfehlung zieht das vor.`);

  // 3. Kraftentwicklung (geschätztes 1RM) – nur Kraftübungen: Halte-, Gleichgewichts-, Ausgleichs- und
  // Bandübungen liefern mit Epley Scheinwerte und Fehlalarme (Epley gilt für belastete Sätze mit wenigen Wdh.)
  // Trend nur bei ≥ 14 Tagen und ≥ 3 Einheiten Abstand: Sprünge in wenigen Tagen kommen meist von anderer
  // Gewichtswahl oder mehr Ausbelastung. Kürzere Vergleiche heißen „vorläufig“; als Ermüdungszeichen zählen sie weiter.
  const TREND_DAYS = 14; const TREND_UNITS = 3;
  const up = []; const early = []; const flat = []; const down = [];
  trackedExercises(data).filter(trendable).slice(0, 10).forEach((ex) => {
    const ser = exerciseSeries(data, ex.id).filter((x) => age(x.date) >= 0 && !x.deload); // Deload ist kein Leistungsabfall
    if (ser.length < 3) return;
    const last = Math.max(...ser.slice(-2).map((x) => x.e1rm));
    const prev = ser.slice(-5, -2).map((x) => x.e1rm);
    const cur = ser.length - (ser[ser.length - 1].e1rm >= last ? 1 : 2); // Einheit mit dem aktuellen Bestwert
    const far = ser.slice(0, Math.max(0, cur - TREND_UNITS + 1)).filter((x) => daysBetween(x.date, ser[cur].date) >= TREND_DAYS).slice(-3);
    const ch = far.length ? pct(last, Math.max(...far.map((x) => x.e1rm))) : null;
    const chShort = pct(last, Math.max(...prev));
    const short = daysBetween(ser[Math.max(0, ser.length - 4)].date, ser[ser.length - 1].date) < TREND_DAYS ? ' (vorläufig)' : '';
    // „Gesunken“ nur gegen den Median der 3 Einheiten davor – ein einzelner Bestwert (Tagesform,
    // Übungsreihenfolge, Satzzahl) löst sonst Fehlalarme aus; mit weniger als 3 Vergleichseinheiten gar nicht
    const chMed = pct(last, median(prev));
    if (prev.length >= 3 && chMed <= -5) { if (ser[ser.length - 1].date >= lastReturn) down.push(`${ex.name} ${fmt1(chMed)} %${short}`); }
    else if (ch != null && ch >= 2) up.push(`${ex.name} +${fmt1(ch)} %`);
    else if (ch == null && chShort >= 2) early.push(`${ex.name} +${fmt1(chShort)} %`);
    else if (isStagnating(data, ex.id)) flat.push(`${ex.name}${short}`);
  });
  if (up.length) add('good', `Kraft steigt: ${up.slice(0, 4).join(', ')}.`);
  if (early.length) add('info', `Vorläufig, noch kein Krafttrend: ${early.slice(0, 4).join(', ')} (Vergleich unter 14 Tagen oder 3 Einheiten).`);
  if (flat.length) add('info', `Stagniert: ${flat.slice(0, 4).join(', ')} – die App wählt dafür automatisch eine Variante.`);
  if (down.length) add('warn', `Leistung gesunken: ${down.slice(0, 4).join(', ')}.`);

  // 4. Ermüdung → Deload (dann keine zusätzlichen Sätze). Ist der Deload nächste Woche ohnehin fällig, nicht vorziehen; direkt nach
  // einem Deload kein zweiter, sondern weniger Sätze und Erholung prüfen; im Tapering steuert der Wettkampf
  const hardCount = efforts.filter((e) => e === 'too_hard').length;
  const fatigue = down.length >= 2 || hardCount >= 2;
  const fatigueWhy = down.length >= 2 ? 'Leistung bei mehreren Übungen gesunken' : 'mehrfach viele Sätze unter dem Wdh.-Ziel';
  const recentDeload = data.sessions.some((s) => s.deload && age(s.date) >= 0 && age(s.date) < 10) && !deload;
  const deloadNow = !deload && !deloadNext && fatigue && !recentDeload && !taper && !reentry;
  const dropPlus = () => {
    for (let i = volumeAdjust.length - 1; i >= 0; i--) if (volumeAdjust[i].delta > 0) volumeAdjust.splice(i, 1);
    findings.forEach((f) => { if (f.text.startsWith('Unter dem Zielvolumen')) f.kind = 'info'; });
  };
  if (deloadNow) { dropPlus(); add('warn', `Ermüdungszeichen (${fatigueWhy}) – die nächsten 6 Tage Deload.`); }
  else if (fatigue && !deload && deloadNext && !taper) { dropPlus(); add('warn', `Ermüdungszeichen (${fatigueWhy}) – nächste Woche ist Deload, genau richtig: nicht auslassen.`); }
  else if (fatigue && recentDeload && !taper) {
    dropPlus();
    ['brust', 'ruecken', 'schultern', 'quadrizeps', 'beinbeuger', 'gesaess'].forEach((m) => {
      const i = volumeAdjust.findIndex((x) => x.muscle === m); if (i >= 0) volumeAdjust.splice(i, 1);
      volumeAdjust.push({ muscle: m, delta: -2, reason: 'Trotz Deload weiter ermüdet – 2 Wochen weniger Sätze.' });
    });
    add('warn', `Trotz Deload weiter Ermüdungszeichen (${fatigueWhy}) – statt eines zweiten Deloads 2 Sätze weniger pro Muskel und Woche.`);
    tips.unshift('Erholung prüfen: 7–9 h Schlaf, genug essen (kein großes Defizit), Stress und beginnende Infekte im Blick behalten.');
  } else if (efforts.filter((e) => e === 'easy').length >= 3) add('info', 'Zuletzt oft am oberen Wdh.-Ende – die Gewichte steigen automatisch, gern etwas mutiger einsteigen.');

  // 5. Belastungssprung (nachgetragene Trainings, Session-RPE)
  const logLoad = (from, to) => (data.activities || []).filter((a) => age(a.date) >= from && age(a.date) < to).reduce((sum, a) => sum + activityLoad(a), 0);
  const load7 = logLoad(0, 7); const load14 = logLoad(7, 14);
  if (load14 > 300 && load7 > load14 * 1.5) {
    add('warn', `Belastung durch nachgetragene Trainings stark gestiegen (${load14} → ${load7}, +${Math.round((load7 / load14 - 1) * 100)} %).`);
    tips.push('Große Belastungssprünge vermeiden: Die nächste Woche nicht weiter steigern.');
  }

  // 6. Laufen / Ausdauer
  const runTarget = rot.filter((x) => x === 'RUN').length;
  if (runTarget) {
    const runs = recentActivities(data, 7, date).filter((a) => a.type === 'jogging' && a.runType !== 'hx_runs');
    add(runs.length >= runTarget ? 'good' : 'info', `${runs.length} von ${runTarget} Läufen diese Woche.`);
    if (goal.longRun && !runs.some((r) => r.runType === 'run_long')) tips.push('Der lange Lauf hat diese Woche gefehlt – er ist die Schlüsseleinheit für den Marathon.');
    // Polarisiert über alle Ausdauereinheiten (auch Rad, Schwimmen … aus den Nachträgen)
    const e14 = recentActivities(data, 14, date).filter((a) => ACT[a.type]?.cardio && Number(a.minutes) >= 20 && a.runType !== 'hx_runs');
    const hardShare = e14.length >= 4 ? e14.filter((a) => a.intensity === 'hart').length / e14.length : null;
    if (hardShare != null && hardShare > 0.4 && ['endurance', 'marathon'].includes(goal.id) && !taper) tips.push(`Zuletzt ${Math.round(hardShare * 100)} % harte Ausdauereinheiten – polarisiert heißt etwa 80 % locker.`);
  }
  if (taper) add('info', dtr <= 3 ? `Wettkampf ${dtr === 0 ? 'heute' : `in ${dtr} ${dtr === 1 ? 'Tag' : 'Tagen'}`}: nur noch locker, viel schlafen, Kohlenhydrate auffüllen.` : `Noch ${dtr} Tage bis zum Wettkampf – Tapering: weniger Umfang, kurze knackige Reize behalten${goal.longRun && dtr <= 10 ? ', kein langer Lauf mehr' : ''}.`);
  if (postRace) add('info', `Wettkampf vor ${sinceRace} ${sinceRace === 1 ? 'Tag' : 'Tagen'} – 1–2 Wochen locker regenerieren, dann ein neues Ziel oder Wettkampfdatum setzen (Mehr → Profil).`);

  // 6b. Ausdauerreize (Ziele mit Athletik/Ausdauer-Anteil): ~2 pro Woche halten die aerobe Fitness, ohne den
  // Muskelaufbau messbar zu stören (Wilson et al. 2012) – 1× Intervalle, 1× Zone 2. Gezählt: erledigte
  // Finisher/Zone-2-Blöcke, Läufe und nachgetragene Ausdauer mit erfasster Dauer (cardioStimuli). Die Meldung
  // nennt, was gezählt wurde.
  let cardioMissing = false;
  const noEasy = deload ? 0 : easyCardioDue(data, date);
  const zone2Tip = 'Nächste Ausdauereinheit locker in Zone 2 (30–45 min) – bis dahin keine Intervalle und kein Finisher.';
  if (noEasy) { add('info', `${noEasy} Ausdauereinheiten in 14 Tagen, keine davon locker.`); tips.unshift(zone2Tip); }
  if (goal.finisher && !deload) {
    const stimList = cardioStimuli(data, date);
    const stim = stimList.map((x) => x.kind);
    const which = stimList.length ? `: ${stimList.slice(-4).map((x) => `${x.name} ${x.date.slice(8, 10)}.${x.date.slice(5, 7)}.`).join(', ')}` : '';
    if (stim.length >= 2) add('good', `${stim.length} Ausdauerreize in den letzten 7 Tagen (Ziel 2)${which || '.'}`);
    else {
      cardioMissing = true;
      const needHard = !stim.some((x) => x !== 'easy'); const needEasy = !stim.some((x) => x !== 'hard');
      const todo = stim.length === 0 ? '1× Intervalle (z. B. 4 × 4 min zügig) und 1× 30–40 min locker in Zone 2'
        : needHard ? 'noch 1× Intervalle (z. B. 4 × 4 min zügig oder 6–10 × 30 s schnell)'
          : needEasy ? 'noch 1× 30–40 min locker in Zone 2' : 'noch 1× Intervalle oder 30–40 min locker in Zone 2';
      add(stim.length ? 'info' : 'warn', `${stim.length} von 2 Ausdauerreizen in den letzten 7 Tagen${which || '.'}`);
      if (!noEasy) tips.unshift(`Ausdauer ergänzen: ${todo} – als Finisher, Laufeinheit (Andere Einheit) oder nachgetragen (Rad, Schwimmen …).`);
    }
  }

  // 7. Sportart: Prävention und Teamtraining
  if (goal.id === 'sport') {
    const team = acts7.filter((a) => ['teamsport', 'match'].includes(a.type)).length;
    add('info', `${team} Teamtraining${team === 1 ? '' : 's'}/Spiel${team === 1 ? '' : 'e'} nachgetragen.`);
    if (goal.sport === 'football' && !sess7.some((s) => s.blocks.some((b) => b.items.some((i) => i.exId === 'nordic_curl' && (i.sets || []).length)))) tips.push('Diese Woche keine Nordic Curls – 1–2 Mal pro Woche halbieren Beinbeugerverletzungen.');
  }

  // 8. Körpergewicht und Körperzusammensetzung
  const bw = bodyweightSeries(data);
  let weightFocus = '';
  if (goal.weightGoal) {
    const ws = weightStatus(data, bw);
    if (ws.toGo != null && ws.toGo <= 0) add('good', 'Zielgewicht erreicht – Gewicht halten oder neues Ziel setzen.');
    else if (ws.pctWeek != null) {
      const p = -ws.pctWeek;
      add(p < 0.25 ? 'info' : p <= 1 ? 'good' : 'warn', `Abnehm-Tempo ${fmt1(Math.abs(ws.pctWeek))} % pro Woche (Ziel 0,5–1 %).`);
      // Stillstand über 4 Wochen (7-Tage-Mittel < 1 % gesunken): fehlendes Kaloriendefizit – Ernährung und
      // Alltagsbewegung lösen das, nicht mehr Sätze (Garthe et al. 2011: ca. 0,7 % pro Woche schont Muskeln)
      const nowW = bw[bw.length - 1]; const oldW = bw.filter((x) => daysBetween(x.date, nowW.date) >= 25).pop();
      const loss4 = oldW && age(nowW.date) < 14 ? -pct(nowW.avg, oldW.avg) * 28 / daysBetween(oldW.date, nowW.date) : null;
      if (loss4 != null && loss4 < 1) {
        tips.unshift('Gewicht steht seit 4 Wochen: ca. 300–500 kcal Defizit pro Tag, mehr Schritte, Protein 1,6–2,2 g/kg.');
        weightFocus = 'Kaloriendefizit herstellen: ca. 300–500 kcal pro Tag und mehr Schritte.';
      } else if (p < 0.25) { tips.push('Gewicht sinkt kaum – etwa 200 kcal pro Tag weniger essen oder mehr Alltagsbewegung (Schritte).'); weightFocus = 'Abnehmen anschieben: ca. 200 kcal pro Tag weniger oder mehr Alltagsbewegung.'; }
      if (p > 1) { tips.push('Du nimmst sehr schnell ab – etwa 200–300 kcal pro Tag mehr essen, damit die Muskeln bleiben (Protein 1,6–2,2 g/kg).'); weightFocus = 'Langsamer abnehmen: ca. 200–300 kcal pro Tag mehr, Krafttraining und Protein halten die Muskeln.'; }
    }
  } else if (bw.length >= 2) {
    const now = bw[bw.length - 1]; const old = bw.filter((x) => daysBetween(x.date, now.date) >= 25).pop();
    if (old) {
      const ch = pct(now.avg, old.avg) * 28 / daysBetween(old.date, now.date); // auf 4 Wochen umgerechnet
      if (goal.id === 'muscle') {
        // Muskelaufbau: ca. 0,25–0,5 % pro Woche ≈ 1–2 % in 4 Wochen, sehr Fortgeschrittene eher 0,5–1 %
        // (Iraki et al. 2019) – darunter fehlt Energie, darüber kommt vor allem Fett dazu
        const [lo, hi] = levelOf(data.profile).factor >= 1.13 ? [0.5, 1] : [1, 2];
        add(ch < lo || ch > hi ? 'info' : 'good', `Gewicht in 4 Wochen ${ch >= 0 ? '+' : ''}${fmt1(ch)} % (Ziel für Muskelaufbau +${fmt1(lo)} bis +${fmt1(hi)} %).`);
        if (ch < lo) { tips.push('Gewicht steigt kaum – etwa 150–200 kcal pro Tag mehr essen (Protein 1,6–2,2 g/kg).'); weightFocus = 'Etwas mehr essen (ca. +150–200 kcal pro Tag) – das Gewicht soll langsam steigen.'; }
        if (ch > hi) { tips.push('Gewicht steigt schneller als nötig – etwa 150–200 kcal pro Tag weniger, damit vor allem Muskeln dazukommen.'); weightFocus = 'Etwas weniger essen (ca. −150–200 kcal pro Tag) – langsamer zunehmen.'; }
      } else if (goal.id === 'strength') {
        if (ch < -0.5) tips.push(`Gewicht in 4 Wochen ${fmt1(ch)} % – für Kraftaufbau etwas mehr essen (leichter Überschuss, Protein 1,6–2,2 g/kg).`);
        if (ch > 2) tips.push(`Gewicht in 4 Wochen +${fmt1(ch)} % – Überschuss eher zu groß, langsamer zunehmen.`);
      }
    }
  }
  compAdjust(data, date).notes.forEach((n) => add('info', n));
  const pf = painFocus(data, date);
  if (pf.length) add('info', `Ausgleich läuft für: ${pf.map((f) => PAIN_NAME[f.region]).join(', ')}.`);
  const sf = strainFocus(data, date);
  if (sf.length) add('info', `Zerrung: ${sf.map((f) => `${MUSCLE_NAME[f.muscle]} (${f.phase === 3 ? 'ab Woche 3, wieder normal' : `Woche ${f.phase}`})`).join(', ')}.`);

  // Fokus & Zusammenfassung
  const focus = taper ? (dtr <= 3 ? 'Wettkampfwoche: locker bleiben und erholt an den Start.' : 'Tapering: frisch an den Start – weniger Umfang, Qualität halten.')
    : postRace ? 'Regenerieren nach dem Wettkampf – locker bewegen, dann neues Ziel setzen.'
    : deloadNow ? 'Erholen: Deload-Woche mit weniger Sätzen und −10 % Gewicht.'
    : fatigue && recentDeload ? 'Erholung zuerst: 2 Wochen weniger Sätze, Schlaf und Essen prüfen.'
    : fatigue && deloadNext && !deload ? 'Durchhalten bis zum Deload – nächste Woche bewusst leichter.'
    : reentry ? `Wiedereinstieg: ${reentry === 1 ? 'die nächsten 2 Kraft-Einheiten' : 'die nächste Kraft-Einheit'} mit 2 Sätzen pro Übung, ca. −10 % Gewicht, 3 Wdh. Reserve.`
    : stale.length ? `Als Nächstes ${staleRegion}: ${stale.map((m) => MUSCLES[m]).join(', ')} hatten über 10 Tage keinen Satz.`
    : pause && !deload ? 'Nach der Pause: wieder ins gewohnte Training finden, Gewichte normal steigern.'
    : lowAttendance && goal.volumeFocus && !deload ? `Kraft-Einheiten einhalten: ${plannedStrength} pro Woche – nachgetragene Trainings ersetzen sie nicht.`
    : !regular ? `Regelmäßig trainieren: ${planned} Einheiten pro Woche.`
      : volumeAdjust.some((v) => v.delta > 0) ? `Mehr Sätze für ${volumeAdjust.filter((v) => v.delta > 0).map((v) => MUSCLES[v.muscle]).join(', ')}.`
        : deload ? 'Deload-Woche: erholen, Technik sauber halten.'
          : weightFocus || (noEasy ? 'Nächste Ausdauereinheit locker: 30–45 min Zone 2.' : cardioMissing ? 'Zwei Ausdauerreize einplanen: 1× Intervalle, 1× 30–40 min Zone 2.'
            : ['endurance', 'marathon'].includes(goal.id) ? 'Weiter so – überwiegend locker laufen, eine Qualitätseinheit pro Woche, Kraft erhalten.'
              : goal.id === 'hyrox' ? 'Weiter so – Läufe und Stationen im Wechsel, Kraft erhalten.'
                : goal.id === 'sport' ? (goal.season === 'saison' ? 'Frisch für die Spiele bleiben – Kraft und Schnelligkeit erhalten.' : 'Weiter so – Kraft und Schnelligkeit für die Saison aufbauen.')
                  : 'Weiter so – Gewichte und Wiederholungen langsam steigern.');
  const warns = findings.filter((f) => f.kind === 'warn').length;
  const summary = taper ? 'Wettkampf in Sicht – jetzt zählt Frische mehr als zusätzliches Training.'
    : postRace ? 'Wettkampf geschafft – jetzt erst einmal erholen.'
    : deloadNow ? 'Deine Werte zeigen Ermüdung – Zeit für eine Erholungswoche.'
    : fatigue && (recentDeload || deloadNext) && !deload ? 'Deine Werte zeigen Ermüdung – Erholung hat jetzt Vorrang.'
    : !regular && !pause ? 'Zuletzt waren es weniger Einheiten als geplant – Regelmäßigkeit bringt jetzt am meisten.'
      : warns ? `Insgesamt solide, mit ${warns === 1 ? 'einem Punkt' : `${warns} Punkten`} zum Nachjustieren.`
        : 'Starke Woche – alles im Zielbereich.';
  if (!tips.length) tips.push('7–9 h Schlaf und genug Protein (1,6–2,2 g/kg) unterstützen den Fortschritt am meisten.');
  return { summary, focus, tips: tips.slice(0, 4), findings, volumeAdjust, avoid: [], deloadNow };
}

// ---------- Kontext für Claude ----------
export function aiContext(data) {
  const recent = data.sessions.filter((s) => daysBetween(s.date, todayISO()) <= 21).slice(-12).map((s) => ({
    datum: s.date,
    titel: s.title,
    ...(s.logged ? { nachgetragen: true, minuten: s.minutes, anstrengung: s.intensity, ...(s.note ? { notiz: String(s.note).slice(0, 120) } : {}) } : {}),
    uebungen: s.blocks.flatMap((b) => b.items).filter((it) => (it.sets || []).some((x) => x.done)).map((it) => ({
      id: it.exId,
      saetze: it.sets.filter((x) => x.done).map((x) => `${x.w || 0}kg×${x.r}`).join(', '),
      ...(s.logged ? {} : { ziel: `${it.lo}-${it.hi}` }),
    })),
    ...(() => {
      const c = s.blocks.flatMap((b) => b.items).filter((it) => condLog(it).min > 0 || condLog(it).m > 0)
        .map((it) => ({ id: it.exId, ...(condLog(it).min ? { minuten: condLog(it).min } : {}), ...(condLog(it).m ? { meter: condLog(it).m } : {}) }));
      return c.length ? { ausdauer: c } : {};
    })(),
  }));
  const trends = trackedExercises(data).filter(trendable).slice(0, 12).map((ex) => {
    const ser = exerciseSeries(data, ex.id);
    const span = ser.length > 4 ? daysBetween(ser[ser.length - 5].date, ser[ser.length - 1].date) : null;
    return {
      id: ex.id, name: ex.name,
      e1rm_aktuell: ser.length ? ser[ser.length - 1].e1rm : null,
      e1rm_vor_4_einheiten: ser.length > 4 ? ser[ser.length - 5].e1rm : null,
      tage_zwischen_den_werten: span,
      ...(span == null || span < 14 ? { vorlaeufig: true } : {}),
      stagniert: isStagnating(data, ex.id),
    };
  });
  const bw = bodyweightSeries(data);
  const bwNow = bw.length ? bw[bw.length - 1].avg : data.profile.weight;
  const bw4w = bw.filter((p) => daysBetween(p.date, todayISO()) >= 25)
  const bwThen = bw4w.length ? bw4w[bw4w.length - 1].avg : null;
  return {
    letzte_einheiten: recent,
    wochenvolumen_saetze_7_tage: weeklyVolume(data, 7),
    zielbereich_saetze_pro_woche: Object.fromEntries(Object.entries(volumeTargets(data)).map(([m, t]) => [m, `${t.min}-${t.max} (${t.freq}x/Woche)`])),
    leistungstrends: trends,
    koerpergewicht: { aktuell_7_tage_mittel: bwNow, vor_4_wochen: bwThen, ...(goalOf(data).weightGoal && data.profile.goalWeight ? { zielgewicht: data.profile.goalWeight } : {}) },
    ...(() => {
      const bc = bodyComp(data);
      if (!bc) return {};
      const r = (v) => (v == null ? null : Math.round(v * 10) / 10);
      return { koerperzusammensetzung: { letzte_messung: bc.last, muskelmasse_kg: r(bc.cur.muscle), koerperfett_pct: r(bc.cur.fat), ...(bc.old ? { vor_ca_wochen: bc.weeks, muskelmasse_kg_damals: r(bc.old.muscle), koerperfett_pct_damals: r(bc.old.fat) } : {}), einordnung_koerperfett: bc.level, app_anpassung: compAdjust(data).notes } };
    })(),
    rueckmeldungen_letzte_einheiten: data.sessions.filter((x) => (x.feedback || x.autoEffort) && daysBetween(x.date, todayISO()) < 21).slice(-6).map((x) => ({
      datum: x.date, einheit: x.title, anstrengung_aus_wdh: effortOf(x) || null,
      ...(x.feedback ? { gefallen: x.feedback.liked || null, beschwerden: (x.feedback.pain || []).map((p) => PAIN_NAME[p]), zerrung: (x.feedback.strain || []).map((m) => MUSCLE_NAME[m]), ...(x.feedback.note ? { notiz: x.feedback.note } : {}) } : {}),
    })),
    nicht_gemochte_uebungen: (data.dislikes || []).map((id) => EX[id]?.name || id),
    // Gezählte Ausdauerreize (wie im Regel-Check): Finisher/Zone 2 aus dem Plan stehen sonst nirgends
    ausdauerreize_7_tage: cardioStimuli(data).map((x) => ({ datum: x.date, art: x.name, ...(x.plan && !x.logged ? { ca_minuten_geplant: x.min } : { minuten: x.min }), ...(x.m ? { meter: x.m } : {}), typ: x.kind === 'easy' ? 'locker' : x.kind === 'hard' ? 'intensiv' : 'mittel', ...(x.plan ? { quelle: 'Finisher/Zone 2 aus dem Plan' } : {}) })),
    weitere_aktivitaeten_14_tage: recentActivities(data, 14).map((a) => ({
      datum: a.date, art: activityName(a), minuten: a.minutes, intensitaet: a.intensity,
      ...(a.km ? { km: a.km } : {}), ...(a.note ? { notiz: a.note } : {}), last_srpe: activityLoad(a),
    })),
  };
}
