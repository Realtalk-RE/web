import { BIOME } from './biomes.js';

export const GROUND = {
	[BIOME.GRASS]: '#a5d17a',
	[BIOME.URBAN]: '#cdcdc8',
	[BIOME.FOREST]: '#7ab55f',
	[BIOME.SAND]: '#f1e2ac',
	[BIOME.WATER]: '#6fb3ea',
	[BIOME.FARM]: '#dccf8f',
	[BIOME.ROCK]: '#aaa59d',
	[BIOME.PARK]: '#8fcb74'
};

export const GROUND_HEIGHT = {
	[BIOME.GRASS]: 0.3,
	[BIOME.URBAN]: 0.3,
	[BIOME.FOREST]: 0.3,
	[BIOME.SAND]: 0.24,
	[BIOME.WATER]: 0.06,
	[BIOME.FARM]: 0.3,
	[BIOME.ROCK]: 0.9,
	[BIOME.PARK]: 0.3
};

export const CLAY = {
	ground: '#e9e9e6',
	building: '#f4f4f2',
	roof: '#dcdcd8',
	road: '#9a9a96'
};

export const SCENE = {
	background: '#eef3f6',
	slab: '#cfd3d6',
	road: '#5e6268',
	bridge: '#7a7e84',
	cityBuilding: '#fbfbf9',
	cityRoof: '#e4e3de',
	treeLeaf: '#47934f',
	treePine: '#2f7d4a',
	treeTrunk: '#8a6a4a',
	sun: '#fff4e0',
	sky: '#dbe9f5',
	glow: '#ffd24a',
	flag: '#ff4d4f',
	neutral: '#c8c8c4'
};

export const KIND = {
	house: { body: '#f2a65a', roof: '#c8553d' },
	townhouse: { body: '#e58a8a', roof: '#a83e4a' },
	condo: { body: '#6f9cf0', roof: '#3d5fb0' },
	multifamily: { body: '#9a7cf0', roof: '#5f46b0' },
	commercial: { body: '#46bfae', roof: '#1f7f72' },
	land: { body: '#d2bd86', roof: '#a8935c' }
};
