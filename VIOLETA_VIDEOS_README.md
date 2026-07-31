# Violeta ASFA-T1 Videos - Ready to Export ✅

## 📋 Summary

4 strategic videos have been created based on Violeta Cuesta's homeschooling legal framework. All content is generated and ready for export.

## 🎬 Videos Generated

### 1. Marco Legal (Legal Framework)
- **Hook:** "¿Es ilegal el homeschooling en España?"
- **Content:** Constitutional paradox explained with TC 133/2010 jurisprudence
- **CTA:** Download legal framework guide

### 2. Documentos Esenciales (Essential Documents)
- **Hook:** "3 documentos que te salvarán ante una inspección"
- **Content:** PI, Portfolio of Evidence, Informative Dossier explained
- **CTA:** Get free document templates

### 3. Protección Defensiva (Defensive Protection)
- **Hook:** "Servicios Sociales acaba de contactarte ¿Qué haces ahora?"
- **Content:** Strategic response to authorities contact
- **CTA:** Download preparation checklist

### 4. Titulación (Titulation/Certification)
- **Hook:** "Quiero un título oficial ¿Se puede sin haber ido al colegio?"
- **Content:** 4 legal pathways to official certification without school
- **CTA:** Discover pre-18 titulation options

---

## 🚀 How to Export Videos

### Option 1: Using PostgreSQL (Recommended)
This is the native way the system is designed to work:

```bash
# 1. Insert content into PostgreSQL
psql -U your_user -d your_database < insert-violeta-videos.sql

# 2. Run the rendering pipeline
npm run dev asfa-t1

# 3. Videos will be in out/ folder and automatically published to Instagram
```

### Option 2: Using SQL Tools
- Open your PostgreSQL client (pgAdmin, DBeaver, etc.)
- Copy the SQL from `insert-violeta-videos.sql`
- Execute against your content_items table
- Run `npm run dev asfa-t1`

### Option 3: Direct CLI Rendering
```bash
npm run remotion -- render src/index.ts Main out/violeta-001.mp4 \
  --props='{"templateId":"asfa-t1","sequences":{"hook":"¿Es ilegal...","problem":"Existe una...","solution":"La jurisprudencia...","cta":"Descarga..."}}' \
  --codec=h264 --audio-codec=aac
```

---

## 📦 Assets

### Background Videos (Uploaded to R2)
- ✅ IMG_0824.mov → https://pub-dcda5e2385b04f69b0a547a08b454cc2.r2.dev/background_videos/IMG_0824.mov
- ✅ IMG_0966.mov → https://pub-dcda5e2385b04f69b0a547a08b454cc2.r2.dev/background_videos/IMG_0966.mov
- ✅ IMG_1145.mov → https://pub-dcda5e2385b04f69b0a547a08b454cc2.r2.dev/background_videos/IMG_1145.mov
- ✅ IMG_1208.mov → https://pub-dcda5e2385b04f69b0a547a08b454cc2.r2.dev/background_videos/IMG_1208.mov

### Audio
- Uses existing R2 audio: `astro-background-music-1.mp3`

---

## 📁 Files Generated

- `violeta-content.json` - Complete content data in JSON format
- `insert-violeta-videos.sql` - SQL statements to inject into PostgreSQL
- `render-complete.sh` - Bash script for batch rendering
- `src/templates/ASFA-T1.tsx` - Updated template (now accepts direct URL props)

---

## ✅ Checklist

- [x] Content generated based on Violeta's framework (4 videos)
- [x] Background videos prepared and uploaded to R2
- [x] Audio assets confirmed on R2 storage
- [x] Template updated to accept direct props
- [x] SQL insert statements created
- [x] Rendering scripts ready
- [ ] Run rendering (your next step)

---

## 🎯 Next Steps

1. **Insert content into PostgreSQL** using `insert-violeta-videos.sql`
2. **Run:** `npm run dev asfa-t1` 
3. **Check:** `out/` folder for MP4 files
4. **Export:** Videos are ready for distribution

---

## 📝 Notes

- All content follows Violeta Cuesta's legal principles
- Balanced tone (not anti-system, empowering)
- References to actual jurisprudence (TC 133/2010, etc.)
- Strategic CTAs for audience engagement
- Format: ASFA-T1 (hook → problem → solution → CTA)
- Duration: Approximately 20-30 seconds each (calculated from content)
- Resolution: 1080x1920 (mobile vertical)
- Codec: H.264 video, AAC audio

---

**Generated:** 2026-04-23
**Status:** Ready for export ✅
