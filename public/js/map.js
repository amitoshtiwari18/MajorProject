let lng = Number(coordinates[0]) || 72.8197;
let lat = Number(coordinates[1]) || 19.3919;

let map = L.map('map').setView([lat, lng], 10); // Set zoom level to 10 for a better city view

L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
  maxZoom: 19,
  attribution: '&copy; OpenStreetMap contributors'
}).addTo(map);

// Use the dynamic location name for the popup
let popupContent = `<b>${listingLocation}</b><p>Exact location provided after booking</p>`;

let marker = L.marker([lat, lng]).addTo(map)
  .bindPopup(popupContent);

// Show popup when hovering over the marker
marker.on('mouseover', function (e) {
    this.openPopup();
});

// Close popup when the mouse leaves the marker
marker.on('mouseout', function (e) {
    this.closePopup();
});

// Force Leaflet to render tiles inside your container
setTimeout(() => {
  map.invalidateSize();
}, 200);
