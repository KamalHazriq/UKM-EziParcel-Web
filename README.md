## Final Year Project About Campus Parcel Management System :smiley:

This project involved developing a **comprehensive parcel management system** that includes a website for staff and a mobile app for students. Staff can **manage parcels, record updates, and make announcements**, while students can track their parcels and set appointments for collection without needing to log in.

### Try it online

- **Demo, no account needed:** https://kamalhazriq.github.io/UKM-EziParcel-Web/?demo
- **Staff log in:** https://kamalhazriq.github.io/UKM-EziParcel-Web/

The demo opens the full staff system with sample data kept in your own browser. It never reads or writes the real database. Opening the demo link again starts over with fresh data.

### Two versions, one system

The website has a new version and the original final year project version. Both use the same Firebase data as the mobile app.

- To go back to the original: **Tetapan → Versi paparan → Guna versi asal**
- To return: press **Guna versi baharu** at the bottom right of the original
- Direct links: `?versi=asal` and `?versi=baharu`

The original files are kept unchanged in [`asal/`](asal/), apart from one line per page that adds the button above.

### What the new version adds

- Day view of appointment slots, showing who is due, late and collected
- Hand over a parcel in two clicks, with the collector's name recorded and an undo
- Printable 100 × 100 mm shelf labels with a barcode, and camera scanning in browsers that support it
- Search by ID, tracking number or name from any page (press `/`)
- Duplicate tracking number warning, "save and add another", filters, sorting, paging and CSV download
- Changing operation hours keeps existing bookings
- Malay and English, light and dark theme, and a phone layout
- Pages open only after a staff log in

### Design rules

Every size on the website comes from the tokens at the top of [`assets/css/gaya.css`](assets/css/gaya.css). Use them instead of typing new values.

| What | Values |
|---|---|
| Text | 12 counts and bottom menu, 14 supporting text, 16 body and controls, 20 section titles and IDs, 24 page titles on phones, 32 page titles and key figures |
| Weight | 400 body, 600 controls and emphasis, 700 titles and IDs, 800 parcel label only |
| Spacing | 4, 8, 12, 16, 24, 32, 40. Only 2 inside tags and charts, and 64 or 96 for empty space around a page |
| Corners | 2 markers, 4 tags, 8 buttons, fields and labels, 12 cards |
| Buttons and fields | 44 high, so they are easy to tap |

The parcel label and the counter hours board are the only text outside the scale. They grow to fill their space so they can be read from a distance.

### The website for this project has the following modules:

- Log In
- Record New Parcel
- Update Parcel
- Update Operation Hours
- Make Announcement
- Manage Appointments

### Built With:

- Visual Studio Code
- HTML
- CSS
- JavaScript
- Firebase  
          
Video Demo : https://youtu.be/ov0ujFm-8zQ?si=xZSnP98nCQhCNwIc

### Firebase security rules

The rules are in [`firebase/firestore.rules`](firebase/firestore.rules) and [`firebase/storage.rules`](firebase/storage.rules). They cover this website and the mobile app together, and take effect only after you publish them in the [Firebase console](https://console.firebase.google.com/).

Both files are exact copies of the ones in the [mobile app repository](https://github.com/KamalHazriq/UKM-EziParcel-Mobile/tree/main/firebase), where they are tested with the real booking code. Change them there first, then copy them here.

| Who | Can do |
|---|---|
| Anyone | See counter hours, slots and announcements |
| Anyone with a tracking number | See that parcel and its booking, and book it if it is free |
| A phone that booked | Change or cancel its own booking |
| Staff | Everything on this website |
| Nobody, except in the console | Change the staff list |

Publish them in this order:

1. Use version 2.1.0 or later of the mobile app. Earlier versions, and the original 2024 app, cannot search or book once the rules are on.
2. **Authentication → Sign-in method**: turn on **Anonymous**. Students still never see a log in. It lets the rules tell which phone made a booking.
3. **Firestore → `staf`**: an account counts as staff only if `staf` has a document whose **ID is that account's User UID** (from Authentication → Users). Add one for each staff member, with the same `emel`, `nama` and `staf_id` as their existing document. Without it, they are locked out of this website.
4. After the counter closes, **Firestore → Rules**: replace everything with `firestore.rules`, then Publish.
5. **Storage → Rules**: replace everything with `storage.rules`, then Publish. Allow it if the console asks to let Storage read Firestore.
6. Log in on this website and wait a few seconds. With the counter closed, it clears the day's bookings, including those made before the rules. A parcel that still says **Sila Ambil** can be set back by editing it.
7. The next day, once the hours are posted, book and cancel once in the mobile app.

To undo, open the Rules history in the console and publish the earlier version again.

### Run it locally

There is no build step. Serve the folder and open it in a browser:

```bash
python3 -m http.server 8000
```

Then go to http://localhost:8000/?demo

| Folder | Contents |
|---|---|
| `index.html`, `assets/` | New version (plain HTML, CSS and JavaScript modules) |
| `assets/js/halaman/` | One file per page |
| `assets/js/gudang.js` | All reads and writes to Firestore |
| `assets/js/demo/` | Sample data and the in-browser stand-in for Firebase |
| `asal/` | Original version |
| `firebase/` | Security rules for Firestore and Storage |

### Credits

[Archivo](https://github.com/Omnibus-Type/Archivo) typeface (SIL Open Font License) and [Lucide](https://lucide.dev) icons (ISC License).
