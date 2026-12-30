// Einstellungen kommen vom Server (config.json), dashboard.py setzt sie hier ein
const K=/*CONFIG*/null;
const APPS=K.apps;
const I={
 mikro:'<rect x="9" y="3" width="6" height="11" rx="3"/><path d="M5.5 11.5a6.5 6.5 0 0 0 13 0M12 18v3"/>',
 kurve:'<path d="M3 16l4.5-6 4 4L16 6l5 8M3 20h18"/>', strom:'<path d="M12 3v8M6.5 7a7.5 7.5 0 1 0 11 0"/>',
 fluegel:'<path d="M4 18c9 1 15-4 16-13-5 0-8 1-10 4M4 18c1-4 3-7 6-9M4 18l-1 3M9 13h6"/>', stapel:'<path d="M12 3l9 5-9 5-9-5zM3 12.5l9 5 9-5M3 17l9 5 9-5"/>',
 schluessel:'<circle cx="8" cy="15" r="4.5"/><path d="M11.5 12L20 3.5M16 7.5l3 3"/>', drache:'<path d="M4 5h16v11H4zM9 20h6M12 16v4M7.5 8.5l3 2.5-3 2.5M12.5 13.5H16"/>',
 ziel:'<circle cx="12" cy="12" r="8.5"/><circle cx="12" cy="12" r="3.5"/><path d="M12 1.5v4M12 18.5v4M1.5 12h4M18.5 12h4"/>', fenster:'<path d="M4 5h16v14H4zM12 5v14M4 12h16"/>',
 blase:'<path d="M4 5h16v11H10l-4 4v-4H4z"/>', knoten:'<circle cx="5" cy="12" r="2.5"/><circle cx="19" cy="6" r="2.5"/><circle cx="19" cy="18" r="2.5"/><path d="M7.5 12H11l5.5-5M11 12l5.5 5"/>',
 schild:'<path d="M12 3l8 3v6c0 4.500-3.500 7.500-8 9-4.500-1.500-8-4.500-8-9V6z"/>', lupe:'<circle cx="10.500" cy="10.500" r="6.500"/><path d="M15.500 15.500L21 21"/>',
 glocke:'<path d="M6 16V10a6 6 0 0 1 12 0v6l1.500 2h-15zM10 21h4"/>', buch:'<path d="M5 4h13v16H7a2 2 0 0 1-2-2zM5 18a2 2 0 0 1 2-2h11"/>', handy:'<rect x="7" y="2.500" width="10" height="19" rx="2"/><path d="M11 18.500h2"/>'};
// g: Gruppe, k: Grösse, p: [Bereich, Zeile] aus dem Wächter für die Anzeige bei Störungen, vm: Nummer in Proxmox
