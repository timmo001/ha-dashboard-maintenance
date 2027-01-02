# Dashboard Maintenance

Custom Lovelace dashboard, view and section strategies for Home Assistant maintenance dashboards.

[![Demo video of the dashboard: low batteries, updates ready to install and devices that cannot be reached](https://files.timmo.dev/public/demos/ha-dashboard-maintenance/maintenance-dashboard-47b82220cc83.webp)](https://files.timmo.dev/public/demos/ha-dashboard-maintenance/maintenance-dashboard-47b82220cc83.mp4)

## What it adds

- `custom:maintenance` dashboard strategy for full dashboards
- `custom:maintenance` view strategy for single Lovelace views
- `custom:maintenance` section strategy for adding one maintenance module to any sections dashboard
- `custom:dm-maintenance-summary-card` for linking to maintenance dashboards
- a strategy editor with a battery attention threshold slider

The generated dashboard focuses on battery-powered devices with numeric battery sensors, orders the devices that need attention first, and opens the device page when you click a tile.

## Features

### Summary view

Shows a condensed snapshot of every enabled module in one place, with the most critical items listed first.

- Displays up to 12 items per category from each enabled module.
- Each category links to its full view when clicked.
- Items are sorted by urgency: batteries by attention status then level, repairs by severity, updates by install status.
- Sections only appear when their module is enabled.
- Shows an empty-state message when no maintenance issues are found.

### Maintenance summary card

Use `custom:dm-maintenance-summary-card` on any dashboard (for example Home Overview) to show a single maintenance count tile that links to your maintenance dashboard.

- Default metric is batteries needing attention.
- Metric can be switched to repairs, updates, availability, or stale.
- Navigation is configurable through `tap_action` / `hold_action` (or `navigation_path`).
- Summary thresholds and safe-list settings are read from the detected `custom:maintenance` dashboard strategy.
- If no maintenance dashboard strategy is found, the card shows an error state.
- Includes a visual card editor in the Lovelace card editor.

### Batteries view

Shows devices with numeric battery sensors, sorted so low-battery devices appear first. Devices can be browsed by area using per-area subviews.

- Devices below `battery_attention_threshold` (default 30 %) are highlighted in an attention section at the top.
- Individual batteries can use their own threshold through `battery_threshold_overrides`. In the visual editor, use "Add override" on the Batteries section to pick a battery and set its threshold. An optional `note` lets you record why, for example because a battery lasts longer in that device.
- Remaining devices are grouped by floor and area, with unassigned devices in an "Other Devices" section.
- Per-area subviews let you browse batteries for a single room; an "All Batteries" subview shows every device.
- When a device has multiple battery sensors the most relevant one is selected automatically.
- Toggle `show_attention_batteries_in_areas` to include or exclude attention-level batteries from area sections.

### Repairs view

Shows all open Home Assistant repair issues.

- Issues are split into three sections by severity: Critical, Error, and Warning.
- Within each section issues are sorted by creation date, newest first.
- Only active, non-ignored issues are shown.
- Shows an empty-state message when there are no open repair issues.

### Updates view

Shows all pending software and firmware updates.

- Updates are grouped into four sections: In Progress, Available & Installable, Skipped Versions, and Other (not installable).
- Each tile shows the friendly name, current version, and latest available version.
- The Summary view shows only in-progress, skipped, and installable updates.
- Shows an empty-state message when everything is up to date.

### Availability view

Shows entities that are currently unavailable, grouped by area with per-area subviews.

- Unavailable entities are grouped by device; entities not belonging to any device are listed separately.
- Per-area subviews let you focus on a single room.
- Device IDs added to `availability_safe_list_device_ids` are excluded from tracking. This is intended for devices you know can go offline and/or do not want to track.
- Shows an empty-state message when all entities are reachable.

### Stale view

Shows entities whose state has not been updated within a configurable time window, grouped by area with per-area subviews.

- Entities are considered stale after `stale_threshold_hours` hours without an update (default 6 h, range 1–72 h).
- Monitored domains include sensors, binary sensors, lights, switches, covers, climate, locks, and more.
- Entities are sorted by staleness, longest first, then alphabetically.
- Per-area subviews let you browse stale entities for a single room; an "All Stale" subview shows everything.
- Unavailable entities are excluded because they are unreachable rather than stale.

<!-- ha-marketplace:exclude-start -->

## Install from the Marketplace

[![Open your Home Assistant instance and open a repository in the Marketplace.](https://my.home-assistant.io/badges/marketplace_repository.svg)](https://my.home-assistant.io/redirect/marketplace_repository/?owner=timmo001&repository=ha-dashboard-maintenance&category=plugin)

1. Open the repository in the Marketplace with the button above, or search for **Dashboard Maintenance** in the Marketplace
2. Select **Install**
3. Reload your browser

The Marketplace adds the dashboard resource for you.

## Local development setup

The local publish flow copies the built bundle into `/config/www/community/ha-dashboard-maintenance/` over SSH with `rsync`, so your development machine needs `ssh` and `rsync`, and your Home Assistant instance needs SSH access set up first.

If you run Home Assistant OS or Supervised, you can use the SSH app:

[![Open your Home Assistant instance and show the dashboard of an add-on.](https://my.home-assistant.io/badges/supervisor_addon.svg)](https://my.home-assistant.io/redirect/supervisor_addon/?addon=core_ssh)

1. Install the SSH app, refer to its setup instructions, and make sure you can log in over SSH before running this script.
2. Copy `.env.example` to `.env`.
3. Set `PUBLISH_TARGET` to your Home Assistant SSH target, for example `root@homeassistant.local` or another SSH user/host that can write to `/config/www`.
4. Optionally set `PUBLISH_PORT` if your SSH service is not on port `22`.
5. Run `pnpm publish-to-local`.
6. Open `Settings -> Dashboards -> three dots menu -> Resources`.
7. Add this dashboard resource:

   - URL: `/local/community/ha-dashboard-maintenance/ha-dashboard-maintenance.js`
   - Type: `module`

8. Reload the dashboard resources or refresh Home Assistant.

## Strategy usage checklist

- The Marketplace registers the resource for you. If you set your dashboard resources in YAML, add `/local/community/ha-dashboard-maintenance/ha-dashboard-maintenance.js` yourself before using `custom:maintenance`.
- The default local publish flow uses the same URL.
- Set the resource type to `module`.

<!-- ha-marketplace:exclude-end -->

## Use as a full dashboard

YAML example:

```yaml
strategy:
  type: custom:maintenance
  battery_attention_threshold: 30
```

Storage dashboard flow:

1. Create an empty dashboard from `/config/lovelace/dashboards`.
2. Open raw configuration.
3. Replace the config with the strategy example above.
4. Save the dashboard.

## Use as a view in an existing dashboard

```yaml
views:
  - strategy:
      type: custom:maintenance
      title: Maintenance
      path: maintenance
      icon: mdi:battery-heart-variant
      battery_attention_threshold: 30
```

## Use as a section in an existing dashboard

In a sections view, add a section, choose **Maintenance** under the custom section types, then pick the module it shows. In YAML:

```yaml
sections:
  - strategy:
      type: custom:maintenance
      module: batteries
      battery_attention_threshold: 20
```

The section shows the same list as that module's part of the summary view, with every item rather than the first 12. It hides itself on the dashboard while the module has nothing to show, and stays visible while you edit the dashboard. The repairs, updates and integrations headings link to their Home Assistant settings pages.

| Key      | Type                                                                                               | Description                     |
| -------- | -------------------------------------------------------------------------------------------------- | ------------------------------- |
| `module` | `"system" \| "batteries" \| "repairs" \| "updates" \| "availability" \| "stale" \| "integrations"` | Which module the section shows. |

The module's own options from the [common options](#common-options-dashboard-and-view-strategy) apply too: `battery_attention_threshold`, `battery_threshold_overrides` and `battery_tile_feature` for batteries, `availability_safe_list_device_ids` for availability, and `stale_threshold_hours` for stale.

## Use the maintenance summary card

```yaml
type: custom:dm-maintenance-summary-card
summary: batteries
tap_action:
  action: navigate
  navigation_path: /maintenance/summary
hold_action:
  action: none
```

### Summary card options

| Key               | Type                                                                 | Default                                | Description                                                                                      |
| ----------------- | -------------------------------------------------------------------- | -------------------------------------- | ------------------------------------------------------------------------------------------------ |
| `summary`         | `"batteries" \| "repairs" \| "updates" \| "availability" \| "stale"` | `"batteries"`                          | Which summary count to display.                                                                  |
| `tap_action`      | action config                                                        | auto-detected maintenance summary path | Frontend-style tap action. If unset, the card auto-detects a maintenance dashboard summary path. |
| `hold_action`     | action config                                                        | `none`                                 | Optional frontend-style hold action.                                                             |
| `navigation_path` | `string`                                                             | detected summary path                  | Shortcut path for navigation (used when `tap_action` is not set).                                |
| `title`           | `string`                                                             | `Maintenance`                          | Optional primary label override.                                                                 |
| `icon`            | `string`                                                             | `mdi:home-heart`                       | Optional icon override.                                                                          |

## Configuration

All options are optional. Omitting a key uses the default shown below.

### Common options (dashboard and view strategy)

| Key                                 | Type                                                                                                   | Default                     | Description                                                                                                                                                     |
| ----------------------------------- | ------------------------------------------------------------------------------------------------------ | --------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `modules`                           | `("system" \| "batteries" \| "repairs" \| "updates" \| "availability" \| "integrations" \| "stale")[]` | every module, in this order | The modules shown, in view order. The summary view lists their sections in the same order. Leave a module out to hide it.                                       |
| `battery_attention_threshold`       | `number`                                                                                               | `30`                        | Battery percentage (0 – 100) below which a device is flagged as needing attention.                                                                              |
| `battery_threshold_overrides`       | `{ entity_id: string; threshold: number; note?: string }[]`                                            | `[]`                        | Per-battery thresholds (0 – 100) that replace `battery_attention_threshold` for the listed battery sensor entities. `note` is optional and shown in the editor. |
| `show_attention_batteries_in_areas` | `boolean`                                                                                              | `true`                      | Show attention-flagged batteries inside per-area sections.                                                                                                      |
| `availability_safe_list_device_ids` | `string[]`                                                                                             | `[]`                        | Device IDs to exclude from availability checks.                                                                                                                 |
| `stale_threshold_hours`             | `number`                                                                                               | `6`                         | Hours (1 – 72) after which an entity is considered stale.                                                                                                       |

Older configs that turn modules off with `<module>_enabled: false` still work while `modules` is unset. The editor replaces them with `modules` on the next change.

### View-only options

These options are only used when the strategy is placed on a single view.

| Key                       | Type                                                                              | Description                                              |
| ------------------------- | --------------------------------------------------------------------------------- | -------------------------------------------------------- |
| `view`                    | `"summary" \| "batteries" \| "repairs" \| "updates" \| "availability" \| "stale"` | Which view to render.                                    |
| `title`                   | `string`                                                                          | Title shown in the view heading.                         |
| `path`                    | `string`                                                                          | URL path for the view.                                   |
| `icon`                    | `string`                                                                          | Icon shown in the navigation.                            |
| `subview`                 | `boolean`                                                                         | Mark this view as a subview (hides it from the sidebar). |
| `area_id`                 | `string`                                                                          | Restrict the view to a single Home Assistant area.       |
| `heading_navigation_path` | `string`                                                                          | Navigation path displayed in the view heading.           |

### Full example

```yaml
strategy:
  type: custom:maintenance
  modules:
    - batteries
    - updates
    - repairs
    - availability
    - stale
  battery_attention_threshold: 20
  battery_threshold_overrides:
    - entity_id: sensor.front_door_lock_battery
      threshold: 40
      note: Lithium cells hold their voltage until nearly empty
  show_attention_batteries_in_areas: false
  availability_safe_list_device_ids:
    - abc123def456
  stale_threshold_hours: 48
```

## Requirements

- Home Assistant **2026.5** or later (required for the built-in `shortcut` card used in the availability and integrations views).

## Current limitations

- It does not add a new built-in or system dashboard.
- It does not appear in the new dashboard template picker, because that picker is currently limited to built-in strategies.
- It does not modify the Home overview, quick search, or other built-in system dashboard navigation.
- It only includes devices with numeric battery percentage sensors. Binary low-battery entities are intentionally skipped.
- The strategy will not load until the dashboard resource is registered.

<!-- ha-marketplace:exclude-start -->

## Development

```bash
pnpm install
pnpm run build
pnpm run lint
pnpm run check
```

`pnpm run build` type-checks and bundles in parallel. `pnpm run lint` runs Oxlint. `pnpm run check` rebuilds the bundle and checks the generated JavaScript syntax. Git commits run lint and check in parallel through a `pre-commit` hook.

## Release layout

- Marketplace release asset: `ha-dashboard-maintenance.js`
- Local build output: `dist/ha-dashboard-maintenance.js`
- Local publish target: `/config/www/community/ha-dashboard-maintenance/ha-dashboard-maintenance.js`
- Recommended local dev resource URL: `/local/community/ha-dashboard-maintenance/ha-dashboard-maintenance.js`

<!-- ha-marketplace:exclude-end -->
