// =======================================================
// 1. КОНФИГУРАЦИЯ И ДАННЫЕ (Отредактируйте только этот раздел)
// =======================================================

// Ваши 100 элементов (КАРТА - ЗНАЧЕНИЕ)
const CARD_DATA = [
    { id: 1, image: "images/24.png", value: 24 },
    { id: 2, image: "images/30.png", value: 30 },
    { id: 3, image: "images/39.png", value: 39 },
    { id: 4, image: "images/67_duzhena.png", value: 67 },
    { id: 5, image: "images/73.png", value: 73 },
    { id: 6, image: "images/74.png", value: 74 },
    { id: 7, image: "images/81.png", value: 81 },
    { id: 8, image: "images/86.png", value: 86 },
    { id: 9, image: "images/116.png", value: 116 },
    { id: 10, image: "images/129.png", value: 129 },
    { id: 11, image: "images/141.png", value: 141 },
    { id: 12, image: "images/165.png", value: 165 },
    { id: 13, image: "images/13.png", value: 13 },
    { id: 14, image: "images/16.png", value: 16 },
    { id: 15, image: "images/19.png", value: 19 },
    { id: 16, image: "images/21_duzhena.png", value: 21 },
    { id: 17, image: "images/21.png", value: 21 },
    { id: 18, image: "images/22.png", value: 22 },
    { id: 19, image: "images/24.png", value: 24 },
    { id: 20, image: "images/28.png", value: 28 },
    { id: 21, image: "images/30_duzhena.png", value: 30 },
    { id: 22, image: "images/40.png", value: 40 },
    { id: 23, image: "images/46.png", value: 46 },
    { id: 24, image: "images/54.png", value: 54 },
    { id: 25, image: "images/63.png", value: 63 },
    { id: 26, image: "images/90.png", value: 90 },
    { id: 27, image: "images/123.png", value: 123 },
    { id: 28, image: "images/156.png", value: 156 },
    { id: 29, image: "images/25.png", value: 25 },
    { id: 30, image: "images/42.png", value: 42 },
    { id: 31, image: "images/43.png", value: 43 },
    { id: 32, image: "images/50.png", value: 50 },
    { id: 33, image: "images/51.png", value: 51 },
    { id: 34, image: "images/52.png", value: 52 },
    { id: 35, image: "images/67.png", value: 67 },
    { id: 36, image: "images/77.png", value: 77 },
    { id: 37, image: "images/100.png", value: 100 },
    { id: 38, image: "images/103.png", value: 103 },
    { id: 39, image: "images/135.png", value: 135 },




    // ДОБАВЬТЕ ОСТАЛЬНЫЕ 95 КАРТОЧЕК СЮДА!
    // Каждая картинка должна быть в папке "images"
];

const TOTAL_QUESTIONS = CARD_DATA.length;
const QUESTION_TYPES = ["choice-number", "choice-image", "text-input"]; // Доступные типы вопросов

// =======================================================
// 2. ИНИЦИАЛИЗАЦИЯ И ПОДГОТОВКА ДАННЫХ
// =======================================================

let currentQuestionIndex = 0;
let score = 0;

// Удобные структуры данных для быстрого доступа
const cardMap = new Map(CARD_DATA.map(card => [card.id, card]));
const ALL_VALUES = CARD_DATA.map(c => c.value);
const ALL_IMAGES = CARD_DATA.map(c => c.image);

// Элементы DOM
const questionArea = document.getElementById('question-area');
const nextButton = document.getElementById('next-btn');
const progressDisplay = document.getElementById('progress');
const feedbackDisplay = document.getElementById('feedback');
const restartButton = document.getElementById('restart-btn');

/**
 * Функция перемешивания (алгоритм Фишера-Йетса)
 */
function shuffle(array) {
    for (let i = array.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [array[i], array[j]] = [array[j], array[i]];
    }
}

/**
 * Генерирует случайные неправильные варианты ответа
 * @param {string | number} correct Правильный ответ (число или путь к картинке)
 * @param {Array} allItems Массив всех возможных правильных ответов (ALL_VALUES или ALL_IMAGES)
 * @param {number} count Количество необходимых неправильных вариантов
 * @returns {Array} Массив неправильных вариантов
 */
function getWrongOptions(correct, allItems, count) {
    // Используем Set для уникальности
    const uniqueItems = Array.from(new Set(allItems)); 
    
    // Фильтруем, чтобы не включить правильный ответ
    const wrongOptions = uniqueItems.filter(item => item.toString() !== correct.toString()); 
    shuffle(wrongOptions);
    
    // Берем только нужное количество
    return wrongOptions.slice(0, count); 
}

/**
 * Генерируем массив вопросов для текущего раунда (QUIZ_FLOW)
 */
function generateQuizFlow() {
    const flow = [];
    if (CARD_DATA.length < 4) {
        console.error("Недостаточно данных в CARD_DATA. Нужно минимум 4 уникальных элемента.");
        return [];
    }

    for (let i = 0; i < TOTAL_QUESTIONS; i++) {
        const randomCardId = CARD_DATA[Math.floor(Math.random() * CARD_DATA.length)].id;
        const randomType = QUESTION_TYPES[Math.floor(Math.random() * QUESTION_TYPES.length)];
        
        flow.push({
            cardId: randomCardId, 
            type: randomType
        });
    }
    shuffle(flow);
    return flow;
}

const QUIZ_FLOW = generateQuizFlow();

// =======================================================
// 3. ФУНКЦИИ ОТОБРАЖЕНИЯ ВОПРОСОВ
// =======================================================

function loadQuestion() {
    if (currentQuestionIndex >= QUIZ_FLOW.length) {
        showResults();
        return;
    }

    const flowItem = QUIZ_FLOW[currentQuestionIndex];
    const cardData = cardMap.get(flowItem.cardId);

    if (!cardData) {
        console.error(`Карта с ID ${flowItem.cardId} не найдена.`);
        currentQuestionIndex++;
        loadQuestion();
        return;
    }

    questionArea.innerHTML = '';
    feedbackDisplay.classList.add('hidden');
    nextButton.disabled = true;
    nextButton.textContent = 'Проверить';
    progressDisplay.textContent = `Вопрос ${currentQuestionIndex + 1} из ${QUIZ_FLOW.length}`;

    switch (flowItem.type) {
        case 'choice-number':
            displayChoiceNumber(cardData.image, cardData.value);
            break;
        case 'choice-image':
            displayChoiceImage(cardData.value, cardData.image);
            break;
        case 'text-input':
            displayTextQuestion(cardData.image, cardData.value);
            nextButton.disabled = false;
            break;
    }
}

// Тип 1: Выбор числа по картинке
function displayChoiceNumber(imagePath, correctAnswer) {
    questionArea.innerHTML = `
        <h2>Какое число соответствует этой картинке?</h2>
        <img id="image-display" src="${imagePath}" alt="Изображение для вопроса">
        <div class="options-grid" id="options-container"></div>
    `;

    const wrongOptions = getWrongOptions(correctAnswer, ALL_VALUES, 3);
    const options = [correctAnswer, ...wrongOptions];
    shuffle(options);

    const optionsContainer = document.getElementById('options-container');
    options.forEach(option => {
        const button = createOptionButton(option, option, correctAnswer);
        optionsContainer.appendChild(button);
    });
}

// Тип 2: Выбор картинки по числу
function displayChoiceImage(questionNumber, correctAnswerImage) {
    questionArea.innerHTML = `
        <h2>Какая картинка соответствует числу: ${questionNumber}?</h2>
        <div class="options-grid" id="options-container"></div>
    `;

    // !!! ВАЖНОЕ ИЗМЕНЕНИЕ: Неправильные варианты берутся из всех картинок, кроме тех, 
    // которые соответствуют правильному числу.
    
    // Получаем все картинки, которые имеют это число (они все "правильные" для этого вопроса)
    const allCorrectImages = CARD_DATA.filter(c => c.value === questionNumber).map(c => c.image);
    
    // Получаем все картинки, которые НЕ имеют это число (все "неправильные" для этого вопроса)
    const allWrongImages = ALL_IMAGES.filter(image => !allCorrectImages.includes(image));
    
    // Выбираем 3 случайных неправильных варианта
    shuffle(allWrongImages);
    const wrongOptions = allWrongImages.slice(0, 3);
    
    // Собираем варианты: один из правильных + 3 неправильных
    // Берем только одну "правильную" картинку, чтобы она была в вариантах
    const options = [allCorrectImages[0], ...wrongOptions]; 
    shuffle(options);

    const optionsContainer = document.getElementById('options-container');
    optionsContainer.style.gridTemplateColumns = 'repeat(4, 1fr)'; 
    
    options.forEach(option => {
        const button = createOptionButton(
            `<img src="${option}" alt="Вариант ответа" style="max-width: 100%; height: 80px; object-fit: contain;">`, 
            option, 
            questionNumber // Передаем ЧИСЛО в качестве правильного ответа, чтобы в обработчике проверить его по карте
        );
        optionsContainer.appendChild(button);
    });
}

// Тип 3: Ввод числа по картинке
function displayTextQuestion(imagePath) {
    questionArea.innerHTML = `
        <h2>Какое число соответствует этой картинке? Введите ответ.</h2>
        <img id="image-display" src="${imagePath}" alt="Изображение для вопроса">
        <div>
            <input type="number" id="text-input" placeholder="Введите число">
        </div>
    `;
}

/**
 * Вспомогательная функция для создания кнопки варианта
 */
function createOptionButton(displayHtml, value, correctAnswer) {
    const button = document.createElement('button');
    button.className = 'option-button';
    button.innerHTML = displayHtml;
    button.dataset.value = value;
    
    button.addEventListener('click', () => {
        handleOptionClick(button, value, correctAnswer);
    });
    return button;
}

// =======================================================
// 4. ЛОГИКА ПРОВЕРКИ И РЕЗУЛЬТАТОВ (ОБНОВЛЕНА)
// =======================================================

/**
 * Обработка выбора варианта (для choice-number и choice-image)
 * @param {HTMLElement} selectedButton Нажатая кнопка
 * @param {string | number} selectedAnswer Выбранное значение
 * @param {string | number} correctAnswer Правильный ответ (Число для choice-number, Число для choice-image)
 */
function handleOptionClick(selectedButton, selectedAnswer, correctAnswer) {
    // Отключаем все кнопки
    Array.from(document.querySelectorAll('.option-button')).forEach(btn => btn.disabled = true);

    const flowItem = QUIZ_FLOW[currentQuestionIndex];
    let isCorrect = false;

    if (flowItem.type === 'choice-image') {
        // Логика для choice-image: выбранный ответ (selectedAnswer) - это путь к картинке.
        // Нужно найти value этой картинки и сравнить с correctAnswer (которое является правильным value).
        
        const cardSelected = CARD_DATA.find(c => c.image === selectedAnswer);
        
        // Если выбранная картинка имеет value, совпадающее с вопросом (correctAnswer)
        if (cardSelected && cardSelected.value.toString() === correctAnswer.toString()) {
            isCorrect = true;
        }
    } else {
        // Логика для choice-number: выбранный ответ - это число, сравниваем с правильным числом
        isCorrect = selectedAnswer.toString() === correctAnswer.toString();
    }
    
    selectedButton.classList.add(isCorrect ? 'correct' : 'incorrect');

    if (isCorrect) {
        score++;
        feedbackDisplay.textContent = '✅ Правильно!';
        feedbackDisplay.className = 'feedback-correct';
    } else {
        feedbackDisplay.textContent = `❌ Неправильно. Правильный ответ: ${correctAnswer}`;
        feedbackDisplay.className = 'feedback-incorrect';
        
        // Подсвечивание правильного ответа
        Array.from(document.querySelectorAll('.option-button')).forEach(btn => {
            if (flowItem.type === 'choice-image') {
                // Подсвечиваем все картинки, у которых value совпадает с правильным числом
                const correctImages = CARD_DATA.filter(c => c.value.toString() === correctAnswer.toString()).map(c => c.image);
                if (correctImages.includes(btn.dataset.value)) {
                    btn.classList.add('correct');
                }
            } else {
                // Подсвечиваем правильное число
                if (btn.dataset.value.toString() === correctAnswer.toString()) {
                    btn.classList.add('correct');
                }
            }
        });
    }

    feedbackDisplay.classList.remove('hidden');
    nextButton.textContent = 'Далее';
    nextButton.disabled = false;
}

// Обработка кнопки "Далее/Проверить"
nextButton.addEventListener('click', () => {
    const flowItem = QUIZ_FLOW[currentQuestionIndex];
    const cardData = cardMap.get(flowItem.cardId);

    // Если это текстовый ввод и мы нажимаем "Проверить"
    if (flowItem.type === 'text-input' && nextButton.textContent === 'Проверить') {
        const input = document.getElementById('text-input');
        const userAnswer = parseInt(input.value);
        const correctAnswer = cardData.value;
        const isCorrect = userAnswer === correctAnswer;
        
        input.disabled = true;

        if (isCorrect) {
            score++;
            feedbackDisplay.textContent = '✅ Правильно!';
            feedbackDisplay.className = 'feedback-correct';
        } else {
            feedbackDisplay.textContent = `❌ Неправильно. Правильный ответ: ${correctAnswer}`;
            feedbackDisplay.className = 'feedback-incorrect';
        }
        
        feedbackDisplay.classList.remove('hidden');
        nextButton.textContent = 'Далее';
        
    } else {
        // Переход к следующему вопросу
        currentQuestionIndex++;
        loadQuestion();
    }
});

/**
 * Отображение результатов
 */
function showResults() {
    const percentage = Math.round((score / QUIZ_FLOW.length) * 100);
    
    questionArea.innerHTML = `
        <h2>Тест завершен! 🎉</h2>
        <p>Вы ответили правильно на **${score}** из **${QUIZ_FLOW.length}** вопросов.</p>
        <p>Ваш результат: **${percentage}%**</p>
    `;
    nextButton.classList.add('hidden');
    restartButton.classList.remove('hidden');
    progressDisplay.textContent = 'Результаты';
    feedbackDisplay.classList.add('hidden');
}

// =======================================================
// 5. ЗАПУСК
// =======================================================

document.addEventListener('DOMContentLoaded', () => {
    if (QUIZ_FLOW.length > 0) {
        loadQuestion();
    } else {
        questionArea.innerHTML = "<h2>Ошибка: Нет вопросов для отображения. Проверьте CARD_DATA.</h2>";
    }
});