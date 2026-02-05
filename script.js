// Movies
const movies = [
  { name: "RRR", price: 250, img: "https://goldenglobes.com/wp-content/uploads/2023/10/RRR-2022.jpg?resize=1152" },
  { name: "Pushpa", price: 200, img: "https://images.news18.com/webstories/2024/04/cropped-trailar_6-2024-04-329cdb803ca2e70d0ce7b296332b5864-scaled-1.jpg" },
  { name: "They Call him OG", price: 300, img: "https://m.media-amazon.com/images/M/MV5BOTg2NDNhZTYtNTYxMS00ZjM5LWIyZWEtMjk2MGI2NmMxZmI4XkEyXkFqcGc@._V1_FMjpg_UX1000_.jpg" },
  { name: "Sita Ramam", price: 180, img: "https://www.xinemas.com/data/upload/movies/2022/sita-ramam-tamil.jpg" }
];

// Theaters per city
const theaters = {
  Hyderabad: ["PVR Gachibowli", "INOX Banjara", "Prasad Multiplex", "Sandhya RTC X Roads", "Cinepolis HiTech", "PVR LB Nagar", "INOX Panjagutta", "SPI Cinemas", "Asian Multiplex", "Carnival Cinemas"],
  Bangalore: ["PVR Koramangala", "INOX Forum Mall", "Cinepolis Orion", "PVR Rajajinagar", "INOX Garuda Mall", "Carnival Cinemas Marathahalli", "PVR Phoenix Marketcity", "Ritz Theatre", "Galaxy Paradise", "Lido Mall Multiplex"],
  Chennai: ["SPI Cinemas Escape", "PVR Phoenix Marketcity", "INOX Ampa Skywalk", "Satyam Cinemas T. Nagar", "Carnival Cinemas Chennai Plaza", "AGS Cinemas Annanagar", "Mayajaal Multiplex", "Ritz Cinemas Royapettah", "EGA Cinemas Velachery", "Cinepolis VGP ECR"],
  Visakhapatnam: ["Cinepolis Visakhapatnam", "INOX MVP", "PVR VUDA", "Carnival Cinemas", "Lido Multiplex", "Cinemax Vizag", "Prasad Multiplex", "Rajahmundry Multiplex", "Surya Cinemas", "Srinivasa Multiplex"]
};

// Showtimes
const showtimes = ["10:00 AM", "1:00 PM", "4:00 PM", "7:00 PM", "10:00 PM"];

// DOM Elements
const cityList = document.getElementById('cityList');
const theaterSelect = document.getElementById('theaterSelect');
const theaterDiv = document.getElementById('theaterDiv');
const dateSelect = document.getElementById('dateSelect');
const dateDiv = document.getElementById('dateDiv');
const dayOfWeekSpan = document.getElementById('dayOfWeek');
const showtimeSelect = document.getElementById('showtimeSelect');
const showtimeDiv = document.getElementById('showtimeDiv');
const movieList = document.getElementById('movieList');
const theaterSection = document.getElementById('theaterSection');
const selectedMovieSpan = document.getElementById('selectedMovie');
const seatsContainer = document.getElementById('seatsContainer');
const selectedSeatsSpan = document.getElementById('selectedSeats');
const totalPriceSpan = document.getElementById('totalPrice');
const bookBtn = document.getElementById('bookBtn');
const confirmation = document.getElementById('confirmation');
const confSeats = document.getElementById('confSeats');
const confMovie = document.getElementById('confMovie');
const confTheater = document.getElementById('confTheater');
const confDate = document.getElementById('confDate');
const confDay = document.getElementById('confDay');
const confShowtime = document.getElementById('confShowtime');

let selectedMovie = null;
let selectedSeats = [];
const MAX_SEATS = 6;
const bookedSeatsMap = {};
const today = new Date().toISOString().split('T')[0];
dateSelect.min = today;

// --- CITY SELECTION ---
cityList.querySelectorAll('.city-card').forEach(card => {
  card.addEventListener('click', () => {
    const city = card.dataset.city;
    theaterSelect.innerHTML = `<option value="">--Select Theater--</option>`;
    if (!theaters[city]) { alert("No theaters available!"); return; }
    theaters[city].forEach(th => {
      const option = document.createElement('option');
      option.value = th;
      option.innerText = th;
      theaterSelect.appendChild(option);
    });
    theaterDiv.style.display = 'block';
    dateDiv.style.display = 'block';
    showtimeDiv.style.display = 'block';
    populateShowtimes();
    populateMovies();
  });
});

// --- DATE CHANGE ---
dateSelect.addEventListener('change', () => {
  const date = new Date(dateSelect.value);
  const dayNames = ["Sunday","Monday","Tuesday","Wednesday","Thursday","Friday","Saturday"];
  dayOfWeekSpan.innerText = dateSelect.value ? dayNames[date.getDay()] : "";
});

// --- POPULATE SHOWTIMES ---
function populateShowtimes() {
  showtimeSelect.innerHTML = `<option value="">--Select Showtime--</option>`;
  showtimes.forEach(time => {
    const opt = document.createElement('option');
    opt.value = time;
    opt.innerText = time;
    showtimeSelect.appendChild(opt);
  });
}

// --- POPULATE MOVIES ---
function populateMovies() {
  movieList.innerHTML = '';
  movies.forEach((movie, index) => {
    const card = document.createElement('div');
    card.className = 'movie-card';
    card.innerHTML = `<img src="${movie.img}" alt="${movie.name}"><h3>${movie.name}</h3>`;
    card.addEventListener('click', () => selectMovie(index));
    movieList.appendChild(card);
  });
}

// --- SELECT MOVIE ---
function selectMovie(index) {
  const theater = theaterSelect.value;
  const date = dateSelect.value;
  const showtime = showtimeSelect.value;
  if (!theater) { alert("Select theater first!"); return; }
  if (!date) { alert("Select date first!"); return; }
  if (!showtime) { alert("Select showtime!"); return; }

  selectedMovie = movies[index];
  selectedSeats = [];

  // Show only selected movie card
  movieList.innerHTML = '';
  const card = document.createElement('div');
  card.className = 'movie-card selected-movie';
  card.innerHTML = `<img src="${selectedMovie.img}" alt="${selectedMovie.name}"><h3>${selectedMovie.name}</h3>`;
  movieList.appendChild(card);

  selectedMovieSpan.innerText = `${selectedMovie.name} - ${theater} (${date} | ${showtime})`;
  theaterSection.style.display = 'block';
  confirmation.style.display = 'none';
  generateSeats();
}

// --- GENERATE SEATS ---
function generateSeats() {
  seatsContainer.innerHTML = '';
  const theater = theaterSelect.value;
  const date = dateSelect.value;
  const showtime = showtimeSelect.value;
  const key = `${selectedMovie.name}|${theater}|${date}|${showtime}`;
  const bookedSeats = bookedSeatsMap[key] || [];

  const seatTypes = ["vip","vip","premium","premium","regular","regular","regular","regular"];
  for (let i = 0; i < 40; i++) {
    const seat = document.createElement('div');
    const type = seatTypes[i%8];
    seat.className = `seat ${type}`;
    seat.innerText = i+1;
    if (bookedSeats.includes(i+1)) seat.classList.add('occupied');
    seat.addEventListener('click', () => toggleSeat(seat, i+1, type));
    seatsContainer.appendChild(seat);
  }
  updateBookingInfo();
}

// --- TOGGLE SEAT ---
function toggleSeat(seat, seatNo, type) {
  if (seat.classList.contains('occupied')) return;
  if (seat.classList.contains('selected')) {
    seat.classList.remove('selected');
    selectedSeats = selectedSeats.filter(s => s !== seatNo);
  } else {
    if (selectedSeats.length >= MAX_SEATS) { alert("Max 6 seats"); return; }
    seat.classList.add('selected');
    selectedSeats.push(seatNo);
  }
  updateBookingInfo();
}

// --- UPDATE BOOKING INFO ---
function updateBookingInfo() {
  selectedSeatsSpan.innerText = selectedSeats.join(', ') || '0';
  const price = selectedSeats.reduce((sum, s) => {
    const seatDiv = Array.from(seatsContainer.children).find(el => el.innerText == s);
    if (seatDiv.classList.contains('vip')) return sum + 400;
    if (seatDiv.classList.contains('premium')) return sum + 300;
    return sum + 200;
  }, 0);
  totalPriceSpan.innerText = price;
}

// --- BOOK SEATS ---
bookBtn.addEventListener('click', () => {
  if (!selectedSeats.length) { alert("Select at least one seat!"); return; }
  const theater = theaterSelect.value;
  const date = dateSelect.value;
  const showtime = showtimeSelect.value;
  const key = `${selectedMovie.name}|${theater}|${date}|${showtime}`;
  bookedSeatsMap[key] = bookedSeatsMap[key] ? bookedSeatsMap[key].concat(selectedSeats) : [...selectedSeats];

  confSeats.innerText = selectedSeats.join(', ');
  confMovie.innerText = selectedMovie.name;
  confTheater.innerText = theater;
  confDate.innerText = date;
  const dayNames = ["Sunday","Monday","Tuesday","Wednesday","Thursday","Friday","Saturday"];
  confDay.innerText = dayNames[new Date(date).getDay()];
  confShowtime.innerText = showtime;

  confirmation.style.display = 'block';
  theaterSection.style.display = 'none';

  celebrate();
});

// --- CELEBRATION ---
function celebrate() {
  const confettiCount = 100;
  for (let i = 0; i < confettiCount; i++) {
    const confetti = document.createElement('div');
    confetti.classList.add('confetti');
    confetti.style.left = Math.random() * window.innerWidth + 'px';
    confetti.style.animationDelay = Math.random() * 2 + 's';
    confetti.style.backgroundColor = `hsl(${Math.random() * 360}, 100%, 50%)`;
    document.body.appendChild(confetti);
    confetti.addEventListener('animationend', () => confetti.remove());
  }
}
