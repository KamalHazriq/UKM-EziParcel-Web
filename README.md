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

### Credits

[Archivo](https://github.com/Omnibus-Type/Archivo) typeface (SIL Open Font License) and [Lucide](https://lucide.dev) icons (ISC License).
