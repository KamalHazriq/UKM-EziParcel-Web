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

The rules are in [`firebase/firestore.rules`](firebase/firestore.rules) and [`firebase/storage.rules`](firebase/storage.rules). They take effect only after you publish them in the [Firebase console](https://console.firebase.google.com/).

| Who | Can do |
|---|---|
| Anyone, no log in | Read parcels, slots, appointments, hours and announcements. Book an appointment: take one free place, create the appointment, change the parcel from "Sedia Diambil" to "Sila Ambil" |
| Staff | Everything above, plus add, change and delete all of these, and upload parcel photos |
| Nobody, except in the console | Change the staff list |

An account counts as staff only if `staf` has a document whose **ID is that account's UID**. Do this first, or staff will be locked out:

1. **Authentication → Users**: copy the staff member's User UID.
2. **Firestore → `staf` → Add document**: paste the UID as the document ID, and add `emel`, `nama` and `staf_id` with the same values as the existing document. Repeat for each staff member.
3. **Firestore → Rules**: replace everything with `firestore.rules`, then Publish.
4. **Storage → Rules**: replace everything with `storage.rules`, then Publish. Allow it if the console asks to let Storage read Firestore.
5. Log in on the website and book a test appointment in the mobile app.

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
