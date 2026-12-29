import siteJson from '../../content/site.json';
import menusJson from '../../content/menus.json';
import galleryJson from '../../content/gallery.json';
import botJson from '../../content/bot.json';
import type {
  BotConfig,
  GalleryCatalog,
  SampleMenu,
  ServiceTrack,
  SiteConfig,
} from './schema';

export const siteConfig = siteJson as SiteConfig;
export const allMenus = (menusJson.menus as SampleMenu[]).filter((m) => m.visible !== false);
export const galleryCatalog = galleryJson as GalleryCatalog;
export const botConfig = botJson as BotConfig;

export function getMenusByTrack(track: ServiceTrack): SampleMenu[] {
  return allMenus.filter((m) => m.serviceTrack === track);
}

export function getOccasionsByTrack(track: ServiceTrack) {
  return siteConfig.occasions.filter((o) => o.serviceTrack === track);
}
