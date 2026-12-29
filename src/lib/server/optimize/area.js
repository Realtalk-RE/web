import marketData from '#lib/server/research/markets.json';
import zipData from '#lib/server/research/zip-prices.json';
import rentData from './furnished-rents.json';
import { areaFinder } from './finder.js';

export const areaFor = areaFinder(marketData.markets, zipData, rentData);
