import StoreSettings from '../models/StoreSettings.js';

export async function getStoreSettings() {
  let settings = await StoreSettings.findOne({ singletonKey: 'store' });
  if (!settings) settings = await StoreSettings.create({ singletonKey: 'store' });
  return settings;
}
