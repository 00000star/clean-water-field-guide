# Clean Water Field Guide

Offline-first emergency water safety field guide for households, field teams, schools, and community groups.

This MVP helps users decide what to do with questionable water during outages and disasters. It is deliberately conservative: it favors bottled or officially safe water, explains when boiling helps, flags chemical-contamination danger, includes bleach-disinfection calculations based on EPA guidance, and keeps source links visible.

## MVP Features

- Risk questionnaire for source, clarity, odor, flood/chemical exposure, and user vulnerability.
- Treatment recommendation panel with clear safety limits.
- Boil guidance with high-altitude warning.
- Bleach-dose helper for common water volumes and 6% or 8.25% unscented household bleach.
- Safe-storage checklist.
- Printable one-page emergency sheet.
- Local saved assessment using `localStorage`.
- Offline PWA manifest and service worker.

## Safety Boundaries

- This tool does not test water.
- It does not make chemical-contaminated water safe.
- It does not replace local health departments, emergency services, or laboratory testing.
- Bleach guidance is only for regular unscented household chlorine bleach that is suitable for disinfection on the label.
- Private wells exposed to flooding need local health department guidance and testing.

## Sources

- CDC: Make Water Safe During an Emergency.
- CDC: Safe Water Storage.
- EPA: Emergency Disinfection of Drinking Water.
- WHO: Household Water Treatment and Safe Storage after Emergencies.

## Run Locally

```bash
cd /home/starking/clean-water-field-guide
npm run start
```

Open:

```text
http://127.0.0.1:4175
```

## Validate

```bash
npm run check
```

