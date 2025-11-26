// Frontend JavaScript

// Global variables
let currentQuestionIndex = 0;
let timerInterval;
let timeLeft = 1800; // 30 minutes in seconds
let userAnswers = [];
let questions = []; // Will be populated from backend
let blockedNumbers = []; // Will be populated from backend

// Page navigation functions
function showLandingPage() {
    document.getElementById('landingPage').style.display = 'block';
    document.getElementById('testPanel').style.display = 'none';
    document.getElementById('adminPanel').style.display = 'none';
}

function showTestPanel() {
    // Check if phone is verified before showing test panel
    const phone = localStorage.getItem('verifiedPhone');
    if (!phone) {
        alert('Please verify your phone number first');
        return;
    }
    
    // Check if phone is blocked
    if (isPhoneBlocked(phone)) {
        alert('This phone number is blocked from attempting further mocks.');
        return;
    }
    
    document.getElementById('landingPage').style.display = 'none';
    document.getElementById('testPanel').style.display = 'block';
    document.getElementById('adminPanel').style.display = 'none';
    
    startTimer();
    loadQuestions();
}

function showAdminPanel() {
    document.getElementById('landingPage').style.display = 'none';
    document.getElementById('testPanel').style.display = 'none';
    document.getElementById('adminPanel').style.display = 'block';
    
    // Load blocked numbers for admin
    loadBlockedNumbers();
}

function showResults() {
    alert('Results feature will be implemented soon');
}

// Phone verification
function verifyPhone() {
    const phoneInput = document.getElementById('phoneInput');
    const phoneError = document.getElementById('phoneError');
    const phone = phoneInput.value.trim();
    
    // Validate phone number
    if (!phone || phone.length !== 10 || isNaN(phone)) {
        phoneError.textContent = 'Please enter a valid 10-digit phone number';
        phoneError.style.display = 'block';
        return;
    }
    
    // Check if phone is blocked
    if (isPhoneBlocked(phone)) {
        phoneError.textContent = 'This phone number is blocked from attempting mocks.';
        phoneError.style.display = 'block';
        return;
    }
    
    // In a real application, you would send OTP here
    // For demo, we'll just store the verified phone
    localStorage.setItem('verifiedPhone', phone);
    phoneError.style.display = 'none';
    alert('Phone verified successfully! You can now start the mock test.');
}

function isPhoneBlocked(phone) {
    // In a real app, this would be an API call to backend
    // For demo, we'll use localStorage
    const blocked = JSON.parse(localStorage.getItem('blockedNumbers') || '[]');
    return blocked.includes(phone);
}

// Timer functions
function startTimer() {
    clearInterval(timerInterval);
    updateTimerDisplay();
    
    timerInterval = setInterval(function() {
        timeLeft--;
        updateTimerDisplay();
        
        if (timeLeft <= 0) {
            endTest();
        }
    }, 1000);
}

function updateTimerDisplay() {
    const minutes = Math.floor(timeLeft / 60);
    const seconds = timeLeft % 60;
    document.getElementById('timer').textContent = 
        `${minutes.toString().padStart(2, '0')}:${seconds.toString().padStart(2, '0')}`;
}

// Question management
function loadQuestions() {
    // In a real app, this would be an API call to backend
    // For demo, we'll create sample questions
    questions = [
        {
            id: 1,
            text: "Sample Question 1: What is the capital of France?",
            options: ["London", "Berlin", "Paris", "Madrid"],
            correctAnswer: 2
        },
        {
            id: 2,
            text: "Sample Question 2: What is 2 + 2?",
            options: ["3", "4", "5", "6"],
            correctAnswer: 1
        }
        // Add more questions as needed
    ];
    
    currentQuestionIndex = 0;
    userAnswers = new Array(questions.length).fill(null);
    displayQuestion();
}

function displayQuestion() {
    if (questions.length === 0) {
        document.getElementById('questionText').textContent = "No questions available";
        document.getElementById('optionsContainer').innerHTML = "";
        return;
    }
    
    const question = questions[currentQuestionIndex];
    document.getElementById('questionText').textContent = question.text;
    
    const optionsContainer = document.getElementById('optionsContainer');
    optionsContainer.innerHTML = "";
    
    question.options.forEach((option, index) => {
        const optionElement = document.createElement('div');
        optionElement.className = 'option';
        
        const optionContent = document.createElement('div');
        optionContent.className = 'option-content';
        
        const optionLabel = document.createElement('div');
        optionLabel.className = 'option-label';
        optionLabel.textContent = String.fromCharCode(65 + index); // A, B, C, D
        
        const optionText = document.createElement('div');
        optionText.className = 'option-text';
        optionText.textContent = option;
        
        const radioInput = document.createElement('input');
        radioInput.type = 'radio';
        radioInput.name = 'option';
        radioInput.value = index;
        radioInput.checked = userAnswers[currentQuestionIndex] === index;
        radioInput.onchange = () => selectOption(index);
        
        optionContent.appendChild(optionLabel);
        optionContent.appendChild(optionText);
        optionElement.appendChild(optionContent);
        optionElement.appendChild(radioInput);
        
        optionsContainer.appendChild(optionElement);
    });
}

function selectOption(optionIndex) {
    userAnswers[currentQuestionIndex] = optionIndex;
}

function nextQuestion() {
    if (currentQuestionIndex < questions.length - 1) {
        currentQuestionIndex++;
        displayQuestion();
    } else {
        alert("This is the last question");
    }
}

function previousQuestion() {
    if (currentQuestionIndex > 0) {
        currentQuestionIndex--;
        displayQuestion();
    }
}

function markForReview() {
    // Implementation for marking question for review
    alert(`Question ${currentQuestionIndex + 1} marked for review`);
}

function clearResponse() {
    userAnswers[currentQuestionIndex] = null;
    const radioInputs = document.querySelectorAll('input[name="option"]');
    radioInputs.forEach(input => input.checked = false);
}

function endTest() {
    clearInterval(timerInterval);
    
    // Calculate score
    let score = 0;
    questions.forEach((question, index) => {
        if (userAnswers[index] === question.correctAnswer) {
            score++;
        }
    });
    
    // In a real app, you would save the result to backend
    alert(`Test ended! Your score: ${score}/${questions.length}`);
    showLandingPage();
}

// Admin functions
function loadBlockedNumbers() {
    const blockedNumbersList = document.getElementById('blockedNumbersList');
    const blocked = JSON.parse(localStorage.getItem('blockedNumbers') || '[]');
    
    blockedNumbersList.innerHTML = "";
    
    if (blocked.length === 0) {
        blockedNumbersList.innerHTML = "<p>No blocked numbers</p>";
        return;
    }
    
    blocked.forEach(phone => {
        const numberElement = document.createElement('div');
        numberElement.className = 'blocked-number';
        numberElement.innerHTML = `
            <span>${phone}</span>
            <button class="btn btn-ghost" onclick="unblockSpecificNumber('${phone}')">Unblock</button>
        `;
        blockedNumbersList.appendChild(numberElement);
    });
}

function blockPhoneNumber() {
    const phoneInput = document.getElementById('blockPhoneInput');
    const phone = phoneInput.value.trim();
    
    if (!phone || phone.length !== 10 || isNaN(phone)) {
        alert('Please enter a valid 10-digit phone number');
        return;
    }
    
    const blocked = JSON.parse(localStorage.getItem('blockedNumbers') || '[]');
    if (!blocked.includes(phone)) {
        blocked.push(phone);
        localStorage.setItem('blockedNumbers', JSON.stringify(blocked));
        alert(`Phone number ${phone} has been blocked`);
        phoneInput.value = '';
        loadBlockedNumbers();
    } else {
        alert('This phone number is already blocked');
    }
}

function unblockPhoneNumber() {
    const phoneInput = document.getElementById('unblockPhoneInput');
    const phone = phoneInput.value.trim();
    
    if (!phone || phone.length !== 10 || isNaN(phone)) {
        alert('Please enter a valid 10-digit phone number');
        return;
    }
    
    unblockSpecificNumber(phone);
    phoneInput.value = '';
}

function unblockSpecificNumber(phone) {
    const blocked = JSON.parse(localStorage.getItem('blockedNumbers') || '[]');
    const index = blocked.indexOf(phone);
    
    if (index !== -1) {
        blocked.splice(index, 1);
        localStorage.setItem('blockedNumbers', JSON.stringify(blocked));
        alert(`Phone number ${phone} has been unblocked`);
        loadBlockedNumbers();
    } else {
        alert('This phone number is not blocked');
    }
}

// Initialize the page
document.addEventListener('DOMContentLoaded', function() {
    // Initialize visitor count
    let count = parseInt(localStorage.getItem('visitorCount') || '0');
    count++;
    localStorage.setItem('visitorCount', count.toString());
    document.getElementById('visitorCount').textContent = count;
    
    // Check if user already has verified phone
    const verifiedPhone = localStorage.getItem('verifiedPhone');
    if (verifiedPhone) {
        document.getElementById('phoneInput').value = verifiedPhone;
    }
});