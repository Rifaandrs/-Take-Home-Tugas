document.addEventListener('DOMContentLoaded', () => {
    const inputTugas = document.getElementById('inputTugas');
    const tambahTugas = document.getElementById('tambahTugas');
    const listTugas = document.getElementById('listTugas');
    const todoImage = document.querySelector('.todoImage');
    const todoContainer = document.querySelector('.todoContainer');
    const progress = document.getElementById('progress');
    const pencapaian = document.getElementById('pencapaian');
    const nilai = document.getElementById('nilai');
    const form = document.querySelector('.inputList');
       
    const toggleTodoState = () => {
        todoImage.style.display = listTugas.children.length === 0 ? 'block' : 'none';
        todoContainer.style.width = listTugas.children.length > 0 ? '100%' : '50%';
    }

    const launchConfetti = () => {
        const confettiLib = window.confetti;
        if (!confettiLib) return;

        const count = 200;
        const defaults = { origin: { y: 0.7 } };

        function fire(particleRatio, opts) {
            confettiLib(Object.assign({}, defaults, opts, {
                particleCount: Math.floor(count * particleRatio),
            }));
        }

        fire(0.25, { spread: 26, startVelocity: 55 });
        fire(0.2,  { spread: 60 });
        fire(0.35, { spread: 100, decay: 0.91, scalar: 0.8 });
        fire(0.1,  { spread: 120, startVelocity: 25, decay: 0.92, scalar: 1.2 });
        fire(0.1,  { spread: 120, startVelocity: 45 });
    };

    const updateProgress = (checkCompletion = true) => {
        const totalTugas = listTugas.children.length;
        const tugasSelesai = listTugas.querySelectorAll('.checkboxTugas:checked').length;

        pencapaian.style.width = totalTugas ? `${(tugasSelesai / totalTugas) * 100}%` : '0%';
        nilai.textContent = `${tugasSelesai} / ${totalTugas}`;

        if(checkCompletion && totalTugas > 0 && tugasSelesai === totalTugas) {
            launchConfetti();
        }
    };

    const saveTugasKeLocalStorage = () => {
        const tugasSelesai = Array.from(listTugas.querySelectorAll('li')).map(li => ({
            text: li.querySelector('span').textContent,
            completed: li.querySelector('.checkboxTugas').checked
        }));
        localStorage.setItem('tugasSelesai', JSON.stringify(tugasSelesai));
    };

    const muatTugasDariLocalStorage = () => {
        const tugasTersimpan = JSON.parse(localStorage.getItem('tugasSelesai')) || [];
        tugasTersimpan.forEach(({ text, completed }) => menambahkanTugas(text, completed, false));
        toggleTodoState();
        updateProgress();
    };

    const menambahkanTugas = (text, completed = false, checkCompletion = true) => {
        const tugasText = text || inputTugas.value.trim();
        if(!tugasText) {
            return;
        }

        const li = document.createElement('li');
        li.innerHTML = `<input type="checkbox" class="checkboxTugas" ${completed ? 'checked' : ''} />
        <span>${tugasText}</span>
        <div class="tombolTugas">
            <button class="editTugas" type="button"><i class="fa-solid fa-pen"></i></button>
            <button class="hapusTugas" type="button"><i class="fa-solid fa-trash"></i></button>
        </div>`;

        const checkboxTugas = li.querySelector('.checkboxTugas');
        const editTugas = li.querySelector('.editTugas');

        if(completed){
            li.classList.add('completed');
            editTugas.disabled = true;
            editTugas.style.opacity = '0.5';
            editTugas.style.pointerEvents = 'none';
        }

        checkboxTugas.addEventListener('change', () => {
            const isChecked = checkboxTugas.checked;
            li.classList.toggle('completed', isChecked);
            editTugas.disabled = isChecked;
            editTugas.style.opacity = isChecked ? '0.5' : '1';
            editTugas.style.pointerEvents = isChecked ? 'none' : 'auto';
            updateProgress();
            saveTugasKeLocalStorage();
        });
        
        editTugas.addEventListener('click', () => {
            if(!checkboxTugas.checked) {
                inputTugas.value = li.querySelector('span').textContent;
                li.remove();
                toggleTodoState();
                updateProgress(false);
                saveTugasKeLocalStorage();
            }
        });

        li.querySelector('.hapusTugas').addEventListener('click', () => {
            li.remove();
            toggleTodoState();
            updateProgress();
            saveTugasKeLocalStorage();
        });

        listTugas.appendChild(li);
        inputTugas.value = '';
        toggleTodoState();
        updateProgress(checkCompletion);
    };

    form.addEventListener('submit', (e) => {
        e.preventDefault();
        menambahkanTugas();
    });

    muatTugasDariLocalStorage();

    inputTugas.addEventListener('keypress', (e) => {
        if(e.key === 'Enter') {
           e.preventDefault();
           menambahkanTugas();
        }
    });
});