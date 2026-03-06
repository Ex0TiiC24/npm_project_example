// ── Config ────────────────────────────────────────────────────────────
const API_URL = 'https://pokeapi.co/api/v2/pokemon?limit=151'; // Gen 1 – change limit as you like

// ── DOM refs ──────────────────────────────────────────────────────────
const loadingState = document.getElementById('loadingState');
const errorState = document.getElementById('errorState');
const errorMessage = document.getElementById('errorMessage');
const pokemonList = document.getElementById('pokemonList');
const searchInput = document.getElementById('searchInput');
const statsBar = document.getElementById('statsBar');
const statsCount = document.getElementById('statsCount');
const retryBtn = document.getElementById('retryBtn');

// ── State ─────────────────────────────────────────────────────────────
let allPokemon = [];

// ── UI helpers ────────────────────────────────────────────────────────
function showLoading() {
    loadingState.classList.remove('hidden');
    errorState.classList.add('hidden');
    pokemonList.classList.add('hidden');
    statsBar.classList.add('hidden');
}

function showError(msg) {
    loadingState.classList.add('hidden');
    errorState.classList.remove('hidden');
    pokemonList.classList.add('hidden');
    errorMessage.textContent = msg;
}

function showList() {
    loadingState.classList.add('hidden');
    errorState.classList.add('hidden');
    pokemonList.classList.remove('hidden');
    statsBar.classList.remove('hidden');
}

// ── Render ────────────────────────────────────────────────────────────
function renderPokemon(list) {
    pokemonList.innerHTML = '';

    if (list.length === 0) {
        const li = document.createElement('li');
        li.className = 'no-results';
        li.textContent = 'No Pokémon found matching your search.';
        pokemonList.appendChild(li);
    } else {
        list.forEach(({ name, url }, index) => {
            // Extract the Pokémon ID from its URL (e.g. .../pokemon/1/)
            const id = url ? url.split('/').filter(Boolean).pop() : index + 1;

            const li = document.createElement('li');
            li.className = 'pokemon-card';
            li.style.animationDelay = `${Math.min(index * 20, 400)}ms`;
            li.innerHTML = `
        <span class="poke-id">#${String(id).padStart(3, '0')}</span>
        <span class="poke-name">${name}</span>
      `;
            pokemonList.appendChild(li);
        });
    }

    statsCount.innerHTML = `Showing <strong>${list.length}</strong> of <strong>${allPokemon.length}</strong> Pokémon`;
}

// ── Fetch ─────────────────────────────────────────────────────────────
async function fetchPokemon() {
    showLoading();
    try {
        const response = await axios.get(API_URL);
        allPokemon = response.data.results;
        renderPokemon(allPokemon);
        showList();
    } catch (err) {
        const msg = err.response
            ? `API error ${err.response.status}: ${err.response.statusText}`
            : 'Could not reach the PokéAPI. Check your connection and try again.';
        showError(msg);
        console.error(err);
    }
}

// ── Search ────────────────────────────────────────────────────────────
searchInput.addEventListener('input', () => {
    const query = searchInput.value.trim().toLowerCase();
    const filtered = allPokemon.filter(p => p.name.includes(query));
    renderPokemon(filtered);
});

// ── Retry ─────────────────────────────────────────────────────────────
retryBtn.addEventListener('click', fetchPokemon);

// ── Init ──────────────────────────────────────────────────────────────
fetchPokemon();
