import { env } from "./config.ts";

export interface BrandAssets {
  /** R2 sub-folder path relative to r2Folder (e.g. "assets/videos") */
  videoFolder: string;
  /** R2 sub-folder path relative to r2Folder (e.g. "assets/audios") */
  audioFolder: string;
  /** Exact filenames of every available background video */
  videos: string[];
  /** Exact filenames of every available background audio */
  audios: string[];
}

export interface BrandConfig {
  id: "asfa" | "mafa";
  name: string;
  igUserId: string | undefined;
  r2Folder: string;
  assets: BrandAssets;
  tables: {
    t1: string | undefined;
    t2: string | undefined;
  };
}

export const SHARED_ASSETS: BrandAssets = {
  videoFolder: "assets/videos",
  audioFolder: "assets/audios",
  videos: [
    "aitxwi3fz3lqrg0xtkg8f7tj.mp4",
    "bzrdxwcqvzk5f962lelkdxuu.mp4",
    "g3k48gqxv5196izy0wfs822f.mp4",
    "g44fnvdv3zfjm74ylzjv22j0.mp4",
    "htoobcd35xrkf8alfwqrt62v.mp4",
    "imhxc9ei4tookjg84ewhf2wa.mp4",
    "jxzzv3qjmqqzmm70z0k1fzuv.mp4",
    "mvl7zy4wslguffe58mz5qcpk.mp4",
    "mwml1ukng70zyg7clwpr61ge.mp4",
    "nj5rlchcn3h5e7e6iltbn6zq.mp4",
    "oampl5n11e99tbjj6tghciys.mp4",
    "obnvggs807x4h501srj8aen0.mp4",
    "oktrngv5984wgo0t689omd52.mp4",
    "rh93e51anr1m2bue6eaaj6x9.mp4",
    "rpjszjtdi102cjvpur83fj28.mp4",
    "ttmwa2tjab0drk6pc6z45pga.mp4",
    "ut6rl8qotx7ip0qk2ybwnftw.mp4",
    "vz7rt1ncsd029bm2e91q95wa.mp4",
    "w6t6m2sigmyq8p5uq0xrz0h5.mp4",
    "wh9ra796fo8msvjhqacp8a8i.mp4",
    "y06xkcojln0yt8jfzksxa6zz.mp4",
    "y3m3hxd2xhwer1qh6sha1bqa.mp4",
    "zje675mtatj8e57lw3j5jtrq.mp4",
    "zt8twx0i6genn97518379lbn.mp4",
  ],
  audios: [
    "cmmby8iih000131qlwn1h62pn.m4a",
    "cmmby8ijb000231ql5xjfxr29.m4a",
    "cmmby8ijt000331qlec8ayx6x.m4a",
    "cmmby8ikf000431qlqx9kmml3.m4a",
    "cmmby8il3000531qli4j8ef2j.m4a",
    "cmmby8im3000631qlz0zc9o0k.m4a",
    "cmmby8is5000731qlemwf2kev.m4a",
    "cmmby8isl000831qlc9m6fug4.m4a",
    "cmmby8it0000931qlekuhdwrv.m4a",
    "cmmby8ite000a31qlwr1d27xh.m4a",
  ],
};

export const BRANDS: Record<string, BrandConfig> = {
  asfa: {
    id: "asfa",
    name: "Astrología Familiar",
    igUserId: env.IG_USER_ID,
    r2Folder: "AstrologiaFamiliar",
    assets: SHARED_ASSETS,
    tables: {
      t1: env.AIRTABLE_ASFA_T1_TABLE_ID,
      t2: env.AIRTABLE_ASFA_T2_TABLE_ID,
    },
  },
  mafa: {
    id: "mafa",
    name: "Manual Familiar",
    igUserId: env.IG_MAFA_USER_ID,
    r2Folder: "ManualFamiliar",
    assets: SHARED_ASSETS,
    tables: {
      t1: env.AIRTABLE_MAFA_T1_TABLE_ID,
      t2: env.AIRTABLE_MAFA_T2_TABLE_ID,
    },
  },
};

export function getBrandFromTemplateId(templateId: string): BrandConfig {
  if (templateId.toLowerCase().startsWith("mafa-")) {
    return BRANDS.mafa;
  }
  return BRANDS.asfa;
}
