import { expect, it } from 'vitest';
import type { ApartmentSlot, Plot1961 } from '../types';
import { nearestModeledBalcony } from './apartmentProximity';

const slot = (id: string, pos: [number, number, number], plot = '1'): ApartmentSlot => ({
  id, plot, building:'A', floor:1, rel_street_floors:0, elevation_asl_m:0, eye_height_asl_m:1.6,
  wing:'full', label_he:id, label_en:id, slot_type:'terraced', primary_aspect:'W', secondary_aspects:[],
  est_rooms:'4', est_net_sqm_band:'90–100', terrace_depth_m:3, balcony_world_3js:pos, confidence:'scenario_estimate',
});
const plot = (id: string, apartments: ApartmentSlot[]): Plot1961 => ({
  plot:id, mavat_name:'', dira_objectid:null, area_m2:0, centroid_3js:[0,0,0], ew_angle_deg:0,
  ground_z_west_m:0, ground_z_center_m:0, ground_z_east_m:0,
  statutory:{zone:'',units:0,primary_sqm:0,service_above_sqm:0,service_below_sqm:0,total_sqm:0,avg_primary_sqm_per_unit:0,max_height_m:0,max_floors:0,max_buildings:0,setbacks_m:[],small_units_min_20pct:0,terraced_units_min_60pct:0,confidence:'scenario_estimate'},
  appendix_2019:{prototype:'',step_direction:'DW',buildings_illustrated:0,parking_access_he:'',parking_access_en:'',confidence:'scenario_estimate'}, buildings:[], apartments,
});

it('returns the closest modeled balcony and uses modest distance tiers', () => {
  const source = slot('source', [0, 0, 0]);
  const close = slot('close', [8, 0, 0]);
  const farther = slot('farther', [20, 0, 0], '2');
  expect(nearestModeledBalcony(source, [plot('1',[source, close]), plot('2',[farther])])).toMatchObject({
    neighbor: {id:'close'}, distanceM:8, samePlot:true, tier:'close',
  });
  expect(nearestModeledBalcony(source, [plot('1',[source]), plot('2',[farther])])).toMatchObject({
    neighbor: {id:'farther'}, distanceM:20, samePlot:false, tier:'nearby',
  });
});
