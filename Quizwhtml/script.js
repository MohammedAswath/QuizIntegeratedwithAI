// Initialize data storage
if (!localStorage.getItem('users')) {
    localStorage.setItem('users', JSON.stringify({
        teachers: [
            { username: 'teacher1', password: 'pass1' },
            { username: 'teacher2', password: 'pass2' }
        ],
        students: [
            { username: 'student1', password: 'pass1' },
            { username: 'student2', password: 'pass2' }
        ]
    }));
}



if (!localStorage.getItem('quizzes')) {
    localStorage.setItem('quizzes', JSON.stringify([]));
}

if (!localStorage.getItem('results')) {
    localStorage.setItem('results', JSON.stringify([]));
}

// Login functionality
function login() {
    const userType = document.getElementById('userType').value;
    const username = document.getElementById('username').value;
    const password = document.getElementById('password').value;
    
    const users = JSON.parse(localStorage.getItem('users'));
    const userList = users[userType + 's'];
    
    const user = userList.find(u => u.username === username && u.password === password);
    
    if (user) {
        document.getElementById('loginContainer').style.display = 'none';
        document.getElementById(userType + 'Dashboard').style.display = 'block';
        localStorage.setItem('currentUser', JSON.stringify({ type: userType, username }));
    } else {
        alert('Invalid credentials');
    }
}

// Teacher functions
function showCreateQuiz() {
    const container = document.getElementById('teacherDashboard');
    container.innerHTML = `
        <h2>Create New Quiz</h2>
        <div class="quiz-form">
            <div class="form-group">
                <label for="quizTitle">Quiz Title:</label>
                <input type="text" id="quizTitle" class="form-control">
            </div>
            <div id="questionsContainer"></div>
            <button onclick="addQuestion()" class="btn btn-secondary">Add Question</button>
            <button onclick="saveQuiz()" class="btn btn-success">Save Quiz</button>
            <button onclick="showTeacherDashboard()" class="btn btn-primary">Back to Dashboard</button>
        </div>
    `;
}

function addQuestion() {
    const container = document.getElementById('questionsContainer');
    const questionCount = container.children.length + 1;
    
    container.innerHTML += `
        <div class="question" id="question${questionCount}">
            <div class="form-group">
                <label>Question ${questionCount}:</label>
                <input type="text" class="form-control question-text" placeholder="Enter question">
            </div>
            <div class="form-group">
                <label>Options:</label>
                <input type="text" class="form-control option" placeholder="Option A">
                <input type="text" class="form-control option" placeholder="Option B">
                <input type="text" class="form-control option" placeholder="Option C">
                <input type="text" class="form-control option" placeholder="Option D">
            </div>
            <div class="form-group">
                <label>Correct Answer:</label>
                <select class="form-control correct-answer">
                    <option value="0">A</option>
                    <option value="1">B</option>
                    <option value="2">C</option>
                    <option value="3">D</option>
                </select>
            </div>
        </div>
    `;
}

function saveQuiz() {
    const title = document.getElementById('quizTitle').value;
    const questions = [];
    const currentUser = JSON.parse(localStorage.getItem('currentUser'));
    
    document.querySelectorAll('.question').forEach(questionDiv => {
        const questionText = questionDiv.querySelector('.question-text').value;
        const options = Array.from(questionDiv.querySelectorAll('.option')).map(input => input.value);
        const correctAnswer = parseInt(questionDiv.querySelector('.correct-answer').value);
        
        // Only add the question if it has text and all options are filled
        if (questionText && options.every(opt => opt.trim() !== '')) {
            questions.push({
                text: questionText,
                options: options,
                correctAnswer: correctAnswer
            });
        }
    });
    
    // Validate quiz before saving
    if (!title.trim()) {
        alert('Please enter a quiz title');
        return;
    }
    
    if (questions.length === 0) {
        alert('Please add at least one complete question');
        return;
    }
    
    const quizzes = JSON.parse(localStorage.getItem('quizzes'));
    const newQuiz = {
        id: Date.now(),
        title,
        questions,
        createdBy: currentUser.username,
        createdAt: new Date().toISOString()
    };
    
    quizzes.push(newQuiz);
    localStorage.setItem('quizzes', JSON.stringify(quizzes));
    showTeacherDashboard();
}

function showQuizResults() {
    const container = document.getElementById('teacherDashboard');
    const quizzes = JSON.parse(localStorage.getItem('quizzes'));
    const results = JSON.parse(localStorage.getItem('results'));
    const currentUser = JSON.parse(localStorage.getItem('currentUser'));
    
    // Filter quizzes created by the current teacher
    const teacherQuizzes = quizzes.filter(quiz => quiz.createdBy === currentUser.username);
    const teacherResults = results.filter(result => 
        teacherQuizzes.some(quiz => quiz.id === result.quizId)
    );
    
    let html = `
        <h2>Quiz Results</h2>
        <div class="results-container">
            <button onclick="downloadAllResults()" class="btn btn-success mb-3">Download All Results</button>
            <table class="table">
                <thead>
                    <tr>
                        <th>Quiz Title</th>
                        <th>Student</th>
                        <th>Score</th>
                        <th>Date</th>
                        <th>Actions</th>
                    </tr>
                </thead>
                <tbody>
    `;
    
    teacherResults.forEach(result => {
        const quiz = quizzes.find(q => q.id === result.quizId);
        html += `
            <tr>
                <td>${quiz.title}</td>
                <td>${result.student}</td>
                <td>${result.score}/${quiz.questions.length}</td>
                <td>${new Date(result.date).toLocaleDateString()}</td>
                <td>
                    <button onclick="viewDetailedResult(${result.quizId}, '${result.student}')" class="btn btn-sm btn-info">View Details</button>
                    <button onclick="downloadResult(${result.quizId}, '${result.student}')" class="btn btn-sm btn-success">Download PDF</button>
                </td>
            </tr>
        `;
    });
    
    html += `
                </tbody>
            </table>
            <button onclick="showTeacherDashboard()" class="btn btn-primary">Back to Dashboard</button>
        </div>
    `;
    
    container.innerHTML = html;
}

// Student functions
function showAvailableQuizzes() {
    const container = document.getElementById('studentDashboard');
    const quizzes = JSON.parse(localStorage.getItem('quizzes'));
    const currentUser = JSON.parse(localStorage.getItem('currentUser'));
    const results = JSON.parse(localStorage.getItem('results'));
    
    let html = `
        <h2>Available Quizzes</h2>
        <div class="quizzes-container">
            <table class="table">
                <thead>
                    <tr>
                        <th>Quiz Title</th>
                        <th>Posted By</th>
                        <th>Posted Date</th>
                        <th>Action</th>
                    </tr>
                </thead>
                <tbody>
    `;
    
    quizzes.forEach(quiz => {
        const hasAttempted = results.some(r => r.quizId === quiz.id && r.student === currentUser.username);
        const quizDate = new Date(quiz.id).toLocaleDateString(); // Using quiz.id as timestamp
        html += `
            <tr>
                <td>${quiz.title}</td>
                <td>Teacher: ${quiz.createdBy}</td>
                <td>${quizDate}</td>
                <td>
                    ${hasAttempted ? 
                        '<button class="btn btn-sm btn-secondary" disabled>Already Attempted</button>' :
                        `<button onclick="attemptQuiz(${quiz.id})" class="btn btn-sm btn-primary">Attempt Quiz</button>`
                    }
                </td>
            </tr>
        `;
    });
    
    html += `
                </tbody>
            </table>
            <button onclick="showStudentDashboard()" class="btn btn-primary">Back to Dashboard</button>
        </div>
    `;
    
    container.innerHTML = html;
}

function attemptQuiz(quizId) {
    const container = document.getElementById('studentDashboard');
    const quizzes = JSON.parse(localStorage.getItem('quizzes'));
    const quiz = quizzes.find(q => q.id === quizId);
    
    let html = `
        <div class="quiz-container">
            <h2>${quiz.title}</h2>
            <p class="mb-3">Posted by: ${quiz.createdBy}</p>
            <form id="quizForm" onsubmit="submitQuiz(event, ${quizId})">
    `;
    
    quiz.questions.forEach((question, index) => {
        html += `
            <div class="question-container mb-4 p-3 border rounded">
                <h4 class="mb-3">Question ${index + 1}: ${question.question}</h4>
                <div class="options-container">
                    ${question.options.map((option, i) => `
                        <div class="form-check mb-2">
                            <input class="form-check-input" 
                                type="radio" 
                                name="q${index}" 
                                id="q${index}opt${i}" 
                                value="${i}" 
                                required>
                            <label class="form-check-label" for="q${index}opt${i}">
                                ${String.fromCharCode(65 + i)}) ${option}
                            </label>
                        </div>
                    `).join('')}
                </div>
            </div>
        `;
    });
    
    html += `
                <div class="actions mt-4">
                    <button type="submit" class="btn btn-success">Submit Quiz</button>
                    <button type="button" onclick="showAvailableQuizzes()" class="btn btn-primary">Cancel</button>
                </div>
            </form>
        </div>
    `;
    
    container.innerHTML = html;

    // Add some custom styles for better quiz appearance
    const style = document.createElement('style');
    style.textContent = `
        .quiz-container {
            max-width: 800px;
            margin: 0 auto;
            padding: 20px;
        }
        .question-container {
            background-color: #f8f9fa;
        }
        .options-container {
            margin-left: 20px;
        }
        .form-check-label {
            cursor: pointer;
            padding: 5px;
            border-radius: 4px;
            width: 100%;
            display: block;
        }
        .form-check-input:checked + .form-check-label {
            background-color: #e3f2fd;
        }
        .actions {
            display: flex;
            gap: 10px;
            justify-content: flex-start;
        }
    `;
    document.head.appendChild(style);
}

function submitQuiz(event, quizId) {
    event.preventDefault();
    const form = event.target;
    const answers = [];
    
    for (let i = 0; i < form.elements.length; i++) {
        if (form.elements[i].type === 'radio' && form.elements[i].checked) {
            answers.push(parseInt(form.elements[i].value));
        }
    }
    
    const quizzes = JSON.parse(localStorage.getItem('quizzes'));
    const quiz = quizzes.find(q => q.id === quizId);
    const currentUser = JSON.parse(localStorage.getItem('currentUser'));
    
    let score = 0;
    quiz.questions.forEach((question, index) => {
        if (question.correctAnswer === answers[index]) {
            score++;
        }
    });
    
    const results = JSON.parse(localStorage.getItem('results'));
    results.push({
        quizId,
        student: currentUser.username,
        score,
        totalQuestions: quiz.questions.length,
        date: Date.now(),
        answers
    });
    
    localStorage.setItem('results', JSON.stringify(results));
    showMyResults();
}

function showMyResults() {
    const container = document.getElementById('studentDashboard');
    const currentUser = JSON.parse(localStorage.getItem('currentUser'));
    const results = JSON.parse(localStorage.getItem('results'));
    const quizzes = JSON.parse(localStorage.getItem('quizzes'));
    
    let html = `
        <h2>My Results</h2>
        <div class="results-container">
            <button onclick="downloadMyPerformanceReport()" class="btn btn-success mb-3">Download My Performance Report</button>
            <table class="table">
                <thead>
                    <tr>
                        <th>Quiz Title</th>
                        <th>Posted By</th>
                        <th>Score</th>
                        <th>Date</th>
                        <th>Actions</th>
                    </tr>
                </thead>
                <tbody>
    `;
    
    const studentResults = results.filter(r => r.student === currentUser.username);
    studentResults.forEach(result => {
        const quiz = quizzes.find(q => q.id === result.quizId);
        html += `
            <tr>
                <td>${quiz.title}</td>
                <td>Teacher: ${quiz.createdBy}</td>
                <td>${result.score}/${result.totalQuestions}</td>
                <td>${new Date(result.date).toLocaleDateString()}</td>
                <td>
                    <button onclick="viewDetailedResult(${result.quizId}, '${currentUser.username}')" class="btn btn-sm btn-info">View Details</button>
                    <button onclick="downloadResult(${result.quizId}, '${currentUser.username}')" class="btn btn-sm btn-success">Download PDF</button>
                </td>
            </tr>
        `;
    });
    
    html += `
                </tbody>
            </table>
            <div class="chart-container">
                <canvas id="performanceChart"></canvas>
            </div>
            <button onclick="showStudentDashboard()" class="btn btn-primary">Back to Dashboard</button>
        </div>
    `;
    
    container.innerHTML = html;
    
    // Create performance chart
    const ctx = document.getElementById('performanceChart').getContext('2d');
    new Chart(ctx, {
        type: 'line',
        data: {
            labels: studentResults.map(r => {
                const quiz = quizzes.find(q => q.id === r.quizId);
                return `${quiz.title} (${quiz.createdBy})`;
            }),
            datasets: [{
                label: 'Performance',
                data: studentResults.map(r => (r.score / r.totalQuestions) * 100),
                borderColor: 'rgb(75, 192, 192)',
                tension: 0.1
            }]
        },
        options: {
            scales: {
                y: {
                    beginAtZero: true,
                    max: 100
                }
            }
        }
    });
}

async function showAISummary(quizId, student) {
    const currentUser = JSON.parse(localStorage.getItem('currentUser'));
    const container = document.getElementById(currentUser.type === 'teacher' ? 'teacherDashboard' : 'studentDashboard');
    const currentContent = container.innerHTML;
    
    // Show loading state
    container.innerHTML = `
        <div class="loading-container">
            <h2>Generating AI Analysis...</h2>
            <div class="spinner"></div>
            <button onclick="viewDetailedResult(${quizId}, '${student}')" class="btn btn-primary">Back to Results</button>
        </div>`;

    try {
        const analysis = await generateAISummary(quizId, student);
        
        if (!analysis) {
            throw new Error('Failed to generate analysis');
        }

        // Ensure all required properties exist with default values
        const safeAnalysis = {
            strengths: Array.isArray(analysis.strengths) ? analysis.strengths : [],
            weaknesses: Array.isArray(analysis.weaknesses) ? analysis.weaknesses : [],
            recommendations: Array.isArray(analysis.recommendations) ? analysis.recommendations : []
        };

        container.innerHTML = `
            <h2>AI Analysis Summary</h2>
            <div class="ai-analysis">
                <div class="analysis-section">
                    <h3>Strengths</h3>
                    ${safeAnalysis.strengths.length > 0 ? `
                        <ul>
                            ${safeAnalysis.strengths.map(strength => `<li>${strength}</li>`).join('')}
                        </ul>
                    ` : '<p>No specific strengths identified</p>'}
                </div>
                <div class="analysis-section">
                    <h3>Areas for Improvement</h3>
                    ${safeAnalysis.weaknesses.length > 0 ? `
                        <ul>
                            ${safeAnalysis.weaknesses.map(weakness => `<li>${weakness}</li>`).join('')}
                        </ul>
                    ` : '<p>No specific areas for improvement identified</p>'}
                </div>
                <div class="analysis-section">
                    <h3>Recommendations</h3>
                    ${safeAnalysis.recommendations.length > 0 ? `
                        <ul>
                            ${safeAnalysis.recommendations.map(rec => `<li>${rec}</li>`).join('')}
                        </ul>
                    ` : '<p>No specific recommendations available</p>'}
                </div>
                <div class="button-group mt-4">
                    <button onclick="viewDetailedResult(${quizId}, '${student}')" class="btn btn-primary me-2">Back to Results</button>
                    <button onclick="downloadAnalysisPDF(${quizId}, '${student}')" class="btn btn-success">
                        <i class="fas fa-download"></i> Download Analysis PDF
                    </button>
                </div>
            </div>
        `;
    } catch (error) {
        console.error('Error generating analysis:', error);
        container.innerHTML = `
            <div class="ai-analysis">
                <div class="alert alert-danger">
                    <h4>Error Generating Analysis</h4>
                    <p>There was a problem generating the AI analysis. This might be because:</p>
                    <ul>
                        <li>The server is not running</li>
                        <li>There was an error processing the quiz data</li>
                        <li>The API key is not configured correctly</li>
                    </ul>
                    <p>Please try again later or contact support.</p>
                </div>
                <div class="button-group mt-4">
                    <button onclick="viewDetailedResult(${quizId}, '${student}')" class="btn btn-primary">Back to Results</button>
                </div>
            </div>
        `;
    }
}

async function generateAISummary(quizId, student) {
    try {
        const quizzes = JSON.parse(localStorage.getItem('quizzes'));
        const results = JSON.parse(localStorage.getItem('results'));
        
        const quiz = quizzes.find(q => q.id === quizId);
        const result = results.find(r => r.quizId === quizId && r.student === student);
        
        if (!quiz || !result) {
            throw new Error('Quiz or result not found');
        }

        const response = await fetch('http://localhost:8000/generate-analysis', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify({
                quizData: quiz.questions,
                studentAnswers: result.answers
            })
        });

        if (!response.ok) {
            throw new Error(`Server responded with status: ${response.status}`);
        }

        const data = await response.json();
        
        // Validate the response data
        if (!data || typeof data !== 'object') {
            throw new Error('Invalid response from server');
        }

        return data;
    } catch (error) {
        console.error('Error generating AI summary:', error);
        // Return a default analysis structure
        return {
            strengths: ['Unable to analyze strengths at this time'],
            weaknesses: ['Unable to analyze areas for improvement at this time'],
            recommendations: ['Please try again later or contact support']
        };
    }
}

function viewDetailedResult(quizId, student) {
    const currentUser = JSON.parse(localStorage.getItem('currentUser'));
    // Determine which dashboard to use based on current user type
    const container = document.getElementById(currentUser.type === 'teacher' ? 'teacherDashboard' : 'studentDashboard');
    const quizzes = JSON.parse(localStorage.getItem('quizzes'));
    const results = JSON.parse(localStorage.getItem('results'));
    
    const quiz = quizzes.find(q => q.id === quizId);
    const result = results.find(r => r.quizId === quizId && r.student === student);
    
    if (!quiz || !result) {
        alert('Quiz or result not found');
        return;
    }
    
    let html = `
        <h2>Detailed Result: ${quiz.title}</h2>
        <div class="detailed-result">
            <div class="result-header">
                <p><strong>Student:</strong> ${student}</p>
                <p><strong>Score:</strong> ${result.score}/${quiz.questions.length}</p>
                <p><strong>Date:</strong> ${new Date(result.date).toLocaleDateString()}</p>
                <button id="backButton" class="btn btn-primary">Back to Results</button>
                <button onclick="downloadResult(${quizId}, '${student}')" class="btn btn-success">Download PDF</button>
                <button onclick="showAISummary(${quizId}, '${student}')" class="btn btn-info">AI Analysis</button>
            </div>
            <div class="questions-container">
    `;
    
    quiz.questions.forEach((question, index) => {
        const studentAnswer = result.answers[index];
        const isCorrect = studentAnswer === question.correctAnswer;
        
        html += `
            <div class="question-result ${isCorrect ? 'correct' : 'incorrect'}">
                <h4>Question ${index + 1}</h4>
                <p>${question.text}</p>
                <div class="options">
                    ${question.options.map((option, i) => `
                        <div class="option ${i === studentAnswer ? 'selected' : ''} ${i === question.correctAnswer ? 'correct' : ''}">
                            ${String.fromCharCode(65 + i)}. ${option}
                        </div>
                    `).join('')}
                </div>
                <p class="result-text">${isCorrect ? 'Correct!' : 'Incorrect'}</p>
            </div>
        `;
    });
    
    html += `
            </div>
        </div>
    `;
    
    container.innerHTML = html;
    
    // Add event listener for back button after the HTML is rendered
    document.getElementById('backButton').addEventListener('click', function() {
        if (currentUser.type === 'teacher') {
            showQuizResults();
        } else {
            showMyResults();
        }
    });
}

async function downloadAnalysisPDF(quizId, student) {
    const { jsPDF } = window.jspdf;
    const doc = new jsPDF();
    const quizzes = JSON.parse(localStorage.getItem('quizzes'));
    const quiz = quizzes.find(q => q.id === quizId);
    
    // Get the analysis data
    const analysis = await generateAISummary(quizId, student);
    if (!analysis) {
        alert('Failed to generate analysis for PDF');
        return;
    }

    let y = 20;
    const lineHeight = 7;
    const margin = 20;
    const pageWidth = doc.internal.pageSize.width;
    
    // Title
    doc.setFontSize(18);
    doc.text('AI Analysis Summary', margin, y);
    y += lineHeight * 2;

    // Quiz and Student Info
    doc.setFontSize(12);
    doc.text(`Quiz: ${quiz.title}`, margin, y);
    y += lineHeight;
    doc.text(`Student: ${student}`, margin, y);
    y += lineHeight;
    doc.text(`Date: ${new Date().toLocaleDateString()}`, margin, y);
    y += lineHeight * 2;

    // Strengths
    doc.setFontSize(14);
    doc.text('Strengths', margin, y);
    y += lineHeight;
    doc.setFontSize(12);
    analysis.strengths.forEach(strength => {
        const lines = doc.splitTextToSize(`• ${strength}`, pageWidth - 2 * margin);
        doc.text(lines, margin, y);
        y += lineHeight * lines.length;
    });
    y += lineHeight;

    // Check if we need a new page
    if (y > doc.internal.pageSize.height - 50) {
        doc.addPage();
        y = 20;
    }

    // Areas for Improvement
    doc.setFontSize(14);
    doc.text('Areas for Improvement', margin, y);
    y += lineHeight;
    doc.setFontSize(12);
    analysis.weaknesses.forEach(weakness => {
        const lines = doc.splitTextToSize(`• ${weakness}`, pageWidth - 2 * margin);
        doc.text(lines, margin, y);
        y += lineHeight * lines.length;
    });
    y += lineHeight;

    // Check if we need a new page
    if (y > doc.internal.pageSize.height - 50) {
        doc.addPage();
        y = 20;
    }

    // Recommendations
    doc.setFontSize(14);
    doc.text('Recommendations', margin, y);
    y += lineHeight;
    doc.setFontSize(12);
    analysis.recommendations.forEach(rec => {
        const lines = doc.splitTextToSize(`• ${rec}`, pageWidth - 2 * margin);
        doc.text(lines, margin, y);
        y += lineHeight * lines.length;
    });

    // Save the PDF
    doc.save(`analysis_${quiz.title}_${student}.pdf`);
}

async function downloadResult(quizId, student) {
    const { jsPDF } = window.jspdf;
    const doc = new jsPDF();
    const quizzes = JSON.parse(localStorage.getItem('quizzes'));
    const results = JSON.parse(localStorage.getItem('results'));
    const quiz = quizzes.find(q => q.id === quizId);
    const result = results.find(r => r.quizId === quizId && r.student === student);
    
    let y = 20;
    doc.text(`Quiz Results: ${quiz.title}`, 20, y);
    y += 10;
    doc.text(`Student: ${student}`, 20, y);
    y += 10;
    doc.text(`Score: ${result.score}/${quiz.questions.length}`, 20, y);
    y += 20;
    
    // Add performance chart
    const chartContainer = document.createElement('div');
    chartContainer.style.width = '400px';
    chartContainer.style.height = '200px';
    document.body.appendChild(chartContainer);
    
    const ctx = document.createElement('canvas');
    chartContainer.appendChild(ctx);
    
    new Chart(ctx, {
        type: 'bar',
        data: {
            labels: ['Score'],
            datasets: [{
                label: 'Performance',
                data: [(result.score / quiz.questions.length) * 100],
                backgroundColor: 'rgba(75, 192, 192, 0.2)',
                borderColor: 'rgba(75, 192, 192, 1)',
                borderWidth: 1
            }]
        },
        options: {
            scales: {
                y: {
                    beginAtZero: true,
                    max: 100
                }
            }
        }
    });
    
    // Convert chart to image and add to PDF
    const chartImage = await new Promise(resolve => {
        setTimeout(() => {
            const image = ctx.toDataURL('image/png');
            resolve(image);
        }, 500);
    });
    
    doc.addImage(chartImage, 'PNG', 20, y, 170, 100);
    y += 120;
    
    quiz.questions.forEach((question, index) => {
        const studentAnswer = result.answers[index];
        const isCorrect = studentAnswer === question.correctAnswer;
        
        doc.text(`Question ${index + 1}: ${question.text}`, 20, y);
        y += 10;
        doc.text(`Your Answer: ${question.options[studentAnswer]}`, 20, y);
        y += 10;
        doc.text(`Correct Answer: ${question.options[question.correctAnswer]}`, 20, y);
        y += 10;
        doc.text(`Status: ${isCorrect ? 'Correct' : 'Incorrect'}`, 20, y);
        y += 20;
    });
    
    document.body.removeChild(chartContainer);
    doc.save(`quiz_result_${quiz.title}_${student}.pdf`);
}

// Navigation functions
function showTeacherDashboard() {
    const container = document.getElementById('teacherDashboard');
    container.innerHTML = `
        <h2>Teacher Dashboard</h2>
        <div class="teacher-actions">
            <button onclick="showCreateQuiz()" class="btn btn-success">Create New Quiz</button>
            <button onclick="showQuizResults()" class="btn btn-info">View Quiz Results</button>
            <button onclick="showStudentPerformance()" class="btn btn-warning">View Student Performance</button>
            <button onclick="showGenerateQuiz()" class="btn btn-primary">Generate Quiz with AI</button>
        </div>
    `;
}

function showStudentDashboard() {
    const container = document.getElementById('studentDashboard');
    container.innerHTML = `
        <h2>Student Dashboard</h2>
        <div class="student-actions">
            <button onclick="showAvailableQuizzes()" class="btn btn-primary">Available Quizzes</button>
            <button onclick="showMyResults()" class="btn btn-info">My Results</button>
        </div>
    `;
}

function showStudentPerformance() {
    const container = document.getElementById('teacherDashboard');
    const results = JSON.parse(localStorage.getItem('results'));
    const quizzes = JSON.parse(localStorage.getItem('quizzes'));
    const users = JSON.parse(localStorage.getItem('users'));
    
    // Get unique students
    const students = [...new Set(results.map(r => r.student))];
    
    let html = `
        <h2>Student Performance Overview</h2>
        <div class="performance-container">
            <button onclick="downloadOverallResults()" class="btn btn-success mb-3">Download Overall Results</button>
            <table class="table">
                <thead>
                    <tr>
                        <th>Student</th>
                        <th>Total Quizzes</th>
                        <th>Average Score</th>
                        <th>Best Score</th>
                        <th>Worst Score</th>
                        <th>Actions</th>
                    </tr>
                </thead>
                <tbody>
    `;
    
    students.forEach(student => {
        const studentResults = results.filter(r => r.student === student);
        const totalQuizzes = studentResults.length;
        const averageScore = totalQuizzes > 0 ? 
            (studentResults.reduce((sum, r) => sum + (r.score / r.totalQuestions), 0) / totalQuizzes * 100).toFixed(2) : 0;
        const bestScore = totalQuizzes > 0 ? 
            Math.max(...studentResults.map(r => (r.score / r.totalQuestions) * 100)).toFixed(2) : 0;
        const worstScore = totalQuizzes > 0 ? 
            Math.min(...studentResults.map(r => (r.score / r.totalQuestions) * 100)).toFixed(2) : 0;
        
        html += `
            <tr>
                <td>${student}</td>
                <td>${totalQuizzes}</td>
                <td>${averageScore}%</td>
                <td>${bestScore}%</td>
                <td>${worstScore}%</td>
                <td>
                    <button onclick="viewStudentHistory('${student}')" class="btn btn-sm btn-info">View History</button>
                    <button onclick="downloadStudentReport('${student}')" class="btn btn-sm btn-success">Download Report</button>
                </td>
            </tr>
        `;
    });
    
    html += `
                </tbody>
            </table>
            <div class="chart-container">
                <canvas id="overallPerformanceChart"></canvas>
            </div>
            <button onclick="showTeacherDashboard()" class="btn btn-primary">Back to Dashboard</button>
        </div>
    `;
    
    container.innerHTML = html;
    
    // Create overall performance chart
    const ctx = document.getElementById('overallPerformanceChart').getContext('2d');
    new Chart(ctx, {
        type: 'bar',
        data: {
            labels: students,
            datasets: [{
                label: 'Average Performance',
                data: students.map(student => {
                    const studentResults = results.filter(r => r.student === student);
                    return studentResults.length > 0 ? 
                        (studentResults.reduce((sum, r) => sum + (r.score / r.totalQuestions), 0) / studentResults.length * 100).toFixed(2) : 0;
                }),
                backgroundColor: 'rgba(75, 192, 192, 0.2)',
                borderColor: 'rgba(75, 192, 192, 1)',
                borderWidth: 1
            }]
        },
        options: {
            scales: {
                y: {
                    beginAtZero: true,
                    max: 100
                }
            }
        }
    });
}

function viewStudentHistory(student) {
    const container = document.getElementById('teacherDashboard');
    const results = JSON.parse(localStorage.getItem('results'));
    const quizzes = JSON.parse(localStorage.getItem('quizzes'));
    
    const studentResults = results.filter(r => r.student === student);
    
    let html = `
        <h2>Performance History: ${student}</h2>
        <div class="history-container">
            <table class="table">
                <thead>
                    <tr>
                        <th>Quiz Title</th>
                        <th>Score</th>
                        <th>Date</th>
                        <th>Actions</th>
                    </tr>
                </thead>
                <tbody>
    `;
    
    studentResults.forEach(result => {
        const quiz = quizzes.find(q => q.id === result.quizId);
        html += `
            <tr>
                <td>${quiz.title}</td>
                <td>${result.score}/${result.totalQuestions} (${((result.score / result.totalQuestions) * 100).toFixed(2)}%)</td>
                <td>${new Date(result.date).toLocaleDateString()}</td>
                <td>
                    <button onclick="viewDetailedResult(${result.quizId}, '${student}')" class="btn btn-sm btn-info">View Details</button>
                </td>
            </tr>
        `;
    });
    
    html += `
                </tbody>
            </table>
            <div class="chart-container">
                <canvas id="studentHistoryChart"></canvas>
            </div>
            <button onclick="showStudentPerformance()" class="btn btn-primary">Back to Performance Overview</button>
        </div>
    `;
    
    container.innerHTML = html;
    
    // Create student history chart
    const ctx = document.getElementById('studentHistoryChart').getContext('2d');
    new Chart(ctx, {
        type: 'line',
        data: {
            labels: studentResults.map(r => new Date(r.date).toLocaleDateString()),
            datasets: [{
                label: 'Performance',
                data: studentResults.map(r => (r.score / r.totalQuestions) * 100),
                borderColor: 'rgb(75, 192, 192)',
                tension: 0.1
            }]
        },
        options: {
            scales: {
                y: {
                    beginAtZero: true,
                    max: 100
                }
            }
        }
    });
}

async function downloadStudentReport(student) {
    const { jsPDF } = window.jspdf;
    const doc = new jsPDF();
    const results = JSON.parse(localStorage.getItem('results'));
    const quizzes = JSON.parse(localStorage.getItem('quizzes'));
    
    const studentResults = results.filter(r => r.student === student);
    const totalQuizzes = studentResults.length;
    const averageScore = totalQuizzes > 0 ? 
        (studentResults.reduce((sum, r) => sum + (r.score / r.totalQuestions), 0) / totalQuizzes * 100).toFixed(2) : 0;
    const bestScore = totalQuizzes > 0 ? 
        Math.max(...studentResults.map(r => (r.score / r.totalQuestions) * 100)).toFixed(2) : 0;
    const worstScore = totalQuizzes > 0 ? 
        Math.min(...studentResults.map(r => (r.score / r.totalQuestions) * 100)).toFixed(2) : 0;
    
    let y = 20;
    doc.text(`Student Performance Report: ${student}`, 20, y);
    y += 10;
    doc.text(`Total Quizzes Attempted: ${totalQuizzes}`, 20, y);
    y += 10;
    doc.text(`Average Score: ${averageScore}%`, 20, y);
    y += 10;
    doc.text(`Best Score: ${bestScore}%`, 20, y);
    y += 10;
    doc.text(`Worst Score: ${worstScore}%`, 20, y);
    y += 20;
    
    // Add performance chart
    const chartContainer = document.createElement('div');
    chartContainer.style.width = '400px';
    chartContainer.style.height = '200px';
    document.body.appendChild(chartContainer);
    
    const ctx = document.createElement('canvas');
    chartContainer.appendChild(ctx);
    
    new Chart(ctx, {
        type: 'line',
        data: {
            labels: studentResults.map(r => new Date(r.date).toLocaleDateString()),
            datasets: [{
                label: 'Performance',
                data: studentResults.map(r => (r.score / r.totalQuestions) * 100),
                borderColor: 'rgb(75, 192, 192)',
                tension: 0.1
            }]
        },
        options: {
            scales: {
                y: {
                    beginAtZero: true,
                    max: 100
                }
            }
        }
    });
    
    // Convert chart to image and add to PDF
    const chartImage = await new Promise(resolve => {
        setTimeout(() => {
            const image = ctx.toDataURL('image/png');
            resolve(image);
        }, 500);
    });
    
    doc.addImage(chartImage, 'PNG', 20, y, 170, 100);
    y += 120;
    
    doc.text('Quiz History:', 20, y);
    y += 10;
    
    studentResults.forEach(result => {
        const quiz = quizzes.find(q => q.id === result.quizId);
        doc.text(`${quiz.title}: ${result.score}/${result.totalQuestions} (${((result.score / result.totalQuestions) * 100).toFixed(2)}%)`, 20, y);
        y += 10;
    });
    
    document.body.removeChild(chartContainer);
    doc.save(`student_report_${student}.pdf`);
}

async function downloadOverallResults() {
    const { jsPDF } = window.jspdf;
    const doc = new jsPDF();
    const results = JSON.parse(localStorage.getItem('results'));
    const quizzes = JSON.parse(localStorage.getItem('quizzes'));
    const users = JSON.parse(localStorage.getItem('users'));
    
    // Get unique students
    const students = [...new Set(results.map(r => r.student))];
    
    let y = 20;
    doc.text('Overall Student Performance Report', 20, y);
    y += 10;
    doc.text(`Report Date: ${new Date().toLocaleDateString()}`, 20, y);
    y += 20;
    
    // Add overall performance chart
    const chartContainer = document.createElement('div');
    chartContainer.style.width = '400px';
    chartContainer.style.height = '200px';
    document.body.appendChild(chartContainer);
    
    const ctx = document.createElement('canvas');
    chartContainer.appendChild(ctx);
    
    new Chart(ctx, {
        type: 'bar',
        data: {
            labels: students,
            datasets: [{
                label: 'Average Performance',
                data: students.map(student => {
                    const studentResults = results.filter(r => r.student === student);
                    return studentResults.length > 0 ? 
                        (studentResults.reduce((sum, r) => sum + (r.score / r.totalQuestions), 0) / studentResults.length * 100).toFixed(2) : 0;
                }),
                backgroundColor: 'rgba(75, 192, 192, 0.2)',
                borderColor: 'rgba(75, 192, 192, 1)',
                borderWidth: 1
            }]
        },
        options: {
            scales: {
                y: {
                    beginAtZero: true,
                    max: 100
                }
            }
        }
    });
    
    // Convert chart to image and add to PDF
    const chartImage = await new Promise(resolve => {
        setTimeout(() => {
            const image = ctx.toDataURL('image/png');
            resolve(image);
        }, 500);
    });
    
    doc.addImage(chartImage, 'PNG', 20, y, 170, 100);
    y += 120;
    
    // Add trend chart
    const trendContainer = document.createElement('div');
    trendContainer.style.width = '400px';
    trendContainer.style.height = '200px';
    document.body.appendChild(trendContainer);
    
    const trendCtx = document.createElement('canvas');
    trendContainer.appendChild(trendCtx);
    
    // Get all unique dates
    const dates = [...new Set(results.map(r => new Date(r.date).toLocaleDateString()))].sort();
    
    new Chart(trendCtx, {
        type: 'line',
        data: {
            labels: dates,
            datasets: students.map(student => {
                const studentResults = results.filter(r => r.student === student);
                return {
                    label: student,
                    data: dates.map(date => {
                        const result = studentResults.find(r => new Date(r.date).toLocaleDateString() === date);
                        return result ? (result.score / result.totalQuestions) * 100 : null;
                    }),
                    borderColor: `rgb(${Math.random() * 255}, ${Math.random() * 255}, ${Math.random() * 255})`,
                    tension: 0.1
                };
            })
        },
        options: {
            scales: {
                y: {
                    beginAtZero: true,
                    max: 100
                }
            }
        }
    });
    
    // Convert trend chart to image and add to PDF
    const trendImage = await new Promise(resolve => {
        setTimeout(() => {
            const image = trendCtx.toDataURL('image/png');
            resolve(image);
        }, 500);
    });
    
    doc.addImage(trendImage, 'PNG', 20, y, 170, 100);
    y += 120;
    
    // Add detailed performance table
    doc.text('Detailed Performance Summary', 20, y);
    y += 10;
    
    students.forEach(student => {
        const studentResults = results.filter(r => r.student === student);
        const totalQuizzes = studentResults.length;
        const averageScore = totalQuizzes > 0 ? 
            (studentResults.reduce((sum, r) => sum + (r.score / r.totalQuestions), 0) / totalQuizzes * 100).toFixed(2) : 0;
        const bestScore = totalQuizzes > 0 ? 
            Math.max(...studentResults.map(r => (r.score / r.totalQuestions) * 100)).toFixed(2) : 0;
        const worstScore = totalQuizzes > 0 ? 
            Math.min(...studentResults.map(r => (r.score / r.totalQuestions) * 100)).toFixed(2) : 0;
        
        doc.text(`Student: ${student}`, 20, y);
        y += 10;
        doc.text(`Total Quizzes: ${totalQuizzes}`, 20, y);
        y += 10;
        doc.text(`Average Score: ${averageScore}%`, 20, y);
        y += 10;
        doc.text(`Best Score: ${bestScore}%`, 20, y);
        y += 10;
        doc.text(`Worst Score: ${worstScore}%`, 20, y);
        y += 20;
        
        // Add new page if needed
        if (y > 250) {
            doc.addPage();
            y = 20;
        }
    });
    
    // Clean up
    document.body.removeChild(chartContainer);
    document.body.removeChild(trendContainer);
    
    doc.save('overall_student_performance_report.pdf');
}

async function downloadAllResults() {
    const { jsPDF } = window.jspdf;
    const doc = new jsPDF();
    const quizzes = JSON.parse(localStorage.getItem('quizzes'));
    const results = JSON.parse(localStorage.getItem('results'));
    const currentUser = JSON.parse(localStorage.getItem('currentUser'));
    
    // Filter results for current teacher's quizzes
    const teacherQuizzes = quizzes.filter(quiz => quiz.createdBy === currentUser.username);
    const teacherResults = results.filter(result => 
        teacherQuizzes.some(quiz => quiz.id === result.quizId)
    );
    
    let y = 20;
    doc.text('All Quiz Results Report', 20, y);
    y += 10;
    doc.text(`Teacher: ${currentUser.username}`, 20, y);
    y += 10;
    doc.text(`Report Date: ${new Date().toLocaleDateString()}`, 20, y);
    y += 20;
    
    // Group results by quiz
    const quizGroups = {};
    teacherResults.forEach(result => {
        if (!quizGroups[result.quizId]) {
            quizGroups[result.quizId] = [];
        }
        quizGroups[result.quizId].push(result);
    });
    
    // Add results for each quiz
    for (const [quizId, quizResults] of Object.entries(quizGroups)) {
        const quiz = quizzes.find(q => q.id === parseInt(quizId));
        
        doc.text(`Quiz: ${quiz.title}`, 20, y);
        y += 10;
        
        // Add quiz performance chart
        const chartContainer = document.createElement('div');
        chartContainer.style.width = '400px';
        chartContainer.style.height = '200px';
        document.body.appendChild(chartContainer);
        
        const ctx = document.createElement('canvas');
        chartContainer.appendChild(ctx);
        
        new Chart(ctx, {
            type: 'bar',
            data: {
                labels: quizResults.map(r => r.student),
                datasets: [{
                    label: 'Score',
                    data: quizResults.map(r => (r.score / quiz.questions.length) * 100),
                    backgroundColor: 'rgba(75, 192, 192, 0.2)',
                    borderColor: 'rgba(75, 192, 192, 1)',
                    borderWidth: 1
                }]
            },
            options: {
                scales: {
                    y: {
                        beginAtZero: true,
                        max: 100
                    }
                }
            }
        });
        
        // Convert chart to image and add to PDF
        const chartImage = await new Promise(resolve => {
            setTimeout(() => {
                const image = ctx.toDataURL('image/png');
                resolve(image);
            }, 500);
        });
        
        doc.addImage(chartImage, 'PNG', 20, y, 170, 100);
        y += 120;
        
        // Add detailed results table
        doc.text('Detailed Results:', 20, y);
        y += 10;
        
        quizResults.forEach(result => {
            doc.text(`Student: ${result.student}`, 20, y);
            y += 10;
            doc.text(`Score: ${result.score}/${quiz.questions.length} (${((result.score / quiz.questions.length) * 100).toFixed(2)}%)`, 20, y);
            y += 10;
            doc.text(`Date: ${new Date(result.date).toLocaleDateString()}`, 20, y);
            y += 20;
            
            // Add new page if needed
            if (y > 250) {
                doc.addPage();
                y = 20;
            }
        });
        
        document.body.removeChild(chartContainer);
    }
    
    doc.save('all_quiz_results_report.pdf');
}

async function downloadMyPerformanceReport() {
    const { jsPDF } = window.jspdf;
    const doc = new jsPDF();
    const currentUser = JSON.parse(localStorage.getItem('currentUser'));
    const results = JSON.parse(localStorage.getItem('results'));
    const quizzes = JSON.parse(localStorage.getItem('quizzes'));
    
    const studentResults = results.filter(r => r.student === currentUser.username);
    
    let y = 20;
    doc.text(`Performance Report: ${currentUser.username}`, 20, y);
    y += 10;
    doc.text(`Report Date: ${new Date().toLocaleDateString()}`, 20, y);
    y += 20;
    
    // Add performance chart
    const chartContainer = document.createElement('div');
    chartContainer.style.width = '400px';
    chartContainer.style.height = '200px';
    document.body.appendChild(chartContainer);
    
    const ctx = document.createElement('canvas');
    chartContainer.appendChild(ctx);
    
    new Chart(ctx, {
        type: 'line',
        data: {
            labels: studentResults.map(r => new Date(r.date).toLocaleDateString()),
            datasets: [{
                label: 'Performance',
                data: studentResults.map(r => (r.score / r.totalQuestions) * 100),
                borderColor: 'rgb(75, 192, 192)',
                tension: 0.1
            }]
        },
        options: {
            scales: {
                y: {
                    beginAtZero: true,
                    max: 100
                }
            }
        }
    });
    
    // Convert chart to image and add to PDF
    const chartImage = await new Promise(resolve => {
        setTimeout(() => {
            const image = ctx.toDataURL('image/png');
            resolve(image);
        }, 500);
    });
    
    doc.addImage(chartImage, 'PNG', 20, y, 170, 100);
    y += 120;
    
    // Add detailed results
    doc.text('Detailed Quiz Results:', 20, y);
    y += 10;
    
    studentResults.forEach(result => {
        const quiz = quizzes.find(q => q.id === result.quizId);
        
        doc.text(`Quiz: ${quiz.title}`, 20, y);
        y += 10;
        doc.text(`Score: ${result.score}/${result.totalQuestions} (${((result.score / result.totalQuestions) * 100).toFixed(2)}%)`, 20, y);
        y += 10;
        doc.text(`Date: ${new Date(result.date).toLocaleDateString()}`, 20, y);
        y += 20;
        
        // Add new page if needed
        if (y > 250) {
            doc.addPage();
            y = 20;
        }
    });
    
    document.body.removeChild(chartContainer);
    doc.save(`my_performance_report_${currentUser.username}.pdf`);
}

function showGenerateQuiz() {
    const container = document.getElementById('teacherDashboard');
    container.innerHTML = `
        <h2>Generate Quiz with AI</h2>
        <div class="quiz-form">
            <div class="form-group">
                <label for="quizTitle">Quiz Title:</label>
                <input type="text" id="quizTitle" class="form-control">
            </div>
            <div class="form-group">
                <label for="topic">Topic:</label>
                <input type="text" id="topic" class="form-control" placeholder="Enter the topic for the quiz">
            </div>
            <div class="form-group">
                <label for="numQuestions">Number of Questions:</label>
                <input type="number" id="numQuestions" class="form-control" min="1" max="20" value="5">
            </div>
            <div class="form-group">
                <label for="difficulty">Difficulty Level:</label>
                <select id="difficulty" class="form-control">
                    <option value="easy">Easy</option>
                    <option value="medium">Medium</option>
                    <option value="hard">Hard</option>
                </select>
            </div>
            <button onclick="generateQuiz()" class="btn btn-primary">Generate Quiz</button>
            <button onclick="showTeacherDashboard()" class="btn btn-secondary">Back to Dashboard</button>
        </div>
        <div id="generatedQuiz" style="margin-top: 20px;"></div>
    `;
}

async function generateQuiz() {
    const topic = document.getElementById('topic').value;
    const numQuestions = document.getElementById('numQuestions').value;
    const difficulty = document.getElementById('difficulty').value;
    const title = document.getElementById('quizTitle').value;

    if (!topic || !title) {
        alert('Please enter both a quiz title and topic');
        return;
    }

    // Show loading state
    const container = document.getElementById('generatedQuiz');
    container.innerHTML = `
        <div class="text-center">
            <div class="spinner-border text-primary" role="status">
                <span class="visually-hidden">Loading...</span>
            </div>
            <p>Generating quiz...</p>
        </div>
    `;

    try {
        const response = await fetch('http://localhost:8000/generate-quiz', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify({
                topic,
                numQuestions: parseInt(numQuestions),
                difficulty
            })
        });

        if (!response.ok) {
            throw new Error(`Server responded with status: ${response.status}`);
        }

        const data = await response.json();

        if (data.error) {
            throw new Error(data.error);
        }

        // If server is not available, generate a sample quiz for demonstration
        if (!data || data.length === 0) {
            const sampleQuiz = generateSampleQuiz(topic, parseInt(numQuestions));
            displayGeneratedQuiz(sampleQuiz, container);
            return;
        }

        displayGeneratedQuiz(data, container);

    } catch (error) {
        console.error('Error:', error);
        // Generate a sample quiz if server is not available
        const sampleQuiz = generateSampleQuiz(topic, parseInt(numQuestions));
        displayGeneratedQuiz(sampleQuiz, container);
    }
}

function generateSampleQuiz(topic, numQuestions) {
    // Generate sample questions based on the topic
    const sampleQuestions = [];
    for (let i = 0; i < numQuestions; i++) {
        sampleQuestions.push({
            question: `Sample question ${i + 1} about ${topic}?`,
            options: [
                `Sample option A for question ${i + 1}`,
                `Sample option B for question ${i + 1}`,
                `Sample option C for question ${i + 1}`,
                `Sample option D for question ${i + 1}`
            ],
            correctAnswer: Math.floor(Math.random() * 4)
        });
    }
    return sampleQuestions;
}

function displayGeneratedQuiz(quizData, container) {
    // Create the preview HTML with editable fields
    let previewHtml = `
        <h3>Generated Quiz Preview</h3>
        <div class="alert alert-info">
            <i class="fas fa-info-circle"></i> You can edit questions and answers before saving. Click on any text to edit.
        </div>
        <div class="generated-questions" id="editableQuestions">
            ${quizData.map((q, i) => `
                <div class="question card mb-3" data-question-index="${i}">
                    <div class="card-body">
                        <div class="form-group">
                            <label><strong>Question ${i + 1}:</strong></label>
                            <textarea class="form-control question-text mb-3" rows="2">${q.question}</textarea>
                        </div>
                        <div class="options-container">
                            <label><strong>Options:</strong></label>
                            ${q.options.map((opt, j) => `
                                <div class="input-group mb-2">
                                    <div class="input-group-prepend">
                                        <div class="input-group-text">
                                            <input type="radio" name="correct_${i}" value="${j}" 
                                                ${j === q.correctAnswer ? 'checked' : ''}>
                                        </div>
                                    </div>
                                    <input type="text" class="form-control option-text" value="${opt}">
                                </div>
                            `).join('')}
                        </div>
                        <div class="mt-2">
                            <button class="btn btn-danger btn-sm" onclick="removeQuestion(${i})">
                                <i class="fas fa-trash"></i> Remove Question
                            </button>
                        </div>
                    </div>
                </div>
            `).join('')}
        </div>
        <div class="mb-3">
            <button onclick="addNewQuestion()" class="btn btn-primary">
                <i class="fas fa-plus"></i> Add New Question
            </button>
        </div>
    `;

    // Add the preview HTML
    container.innerHTML = previewHtml;
    
    // Create save button
    const saveButton = document.createElement('button');
    saveButton.className = 'btn btn-success btn-lg';
    saveButton.innerHTML = '<i class="fas fa-save"></i> Save Quiz';
    saveButton.onclick = function() {
        const updatedQuizData = collectEditedQuizData();
        saveGeneratedQuiz(updatedQuizData);
    };
    
    container.appendChild(saveButton);
}

function collectEditedQuizData() {
    const title = document.getElementById('quizTitle').value;
    const questions = [];
    const questionElements = document.querySelectorAll('#editableQuestions .question');
    
    questionElements.forEach((questionEl) => {
        const questionText = questionEl.querySelector('.question-text').value;
        const options = Array.from(questionEl.querySelectorAll('.option-text')).map(input => input.value);
        const correctAnswer = parseInt(questionEl.querySelector('input[type="radio"]:checked').value);
        
        questions.push({
            question: questionText,
            options: options,
            correctAnswer: correctAnswer
        });
    });
    
    return {
        title: title,
        questions: questions
    };
}

function removeQuestion(index) {
    const questionElement = document.querySelector(`[data-question-index="${index}"]`);
    if (questionElement) {
        questionElement.remove();
        // Renumber remaining questions
        document.querySelectorAll('#editableQuestions .question').forEach((el, i) => {
            el.setAttribute('data-question-index', i);
            el.querySelector('label strong').textContent = `Question ${i + 1}:`;
            const radioInputs = el.querySelectorAll('input[type="radio"]');
            radioInputs.forEach(input => {
                input.name = `correct_${i}`;
            });
        });
    }
}

function addNewQuestion() {
    const questionsContainer = document.getElementById('editableQuestions');
    const newIndex = questionsContainer.children.length;
    
    const newQuestionElement = document.createElement('div');
    newQuestionElement.className = 'question card mb-3';
    newQuestionElement.setAttribute('data-question-index', newIndex);
    
    newQuestionElement.innerHTML = `
        <div class="card-body">
            <div class="form-group">
                <label><strong>Question ${newIndex + 1}:</strong></label>
                <textarea class="form-control question-text mb-3" rows="2" placeholder="Enter your question"></textarea>
            </div>
            <div class="options-container">
                <label><strong>Options:</strong></label>
                ${Array(4).fill(0).map((_, j) => `
                    <div class="input-group mb-2">
                        <div class="input-group-prepend">
                            <div class="input-group-text">
                                <input type="radio" name="correct_${newIndex}" value="${j}" ${j === 0 ? 'checked' : ''}>
                            </div>
                        </div>
                        <input type="text" class="form-control option-text" placeholder="Option ${['A', 'B', 'C', 'D'][j]}">
                    </div>
                `).join('')}
            </div>
            <div class="mt-2">
                <button class="btn btn-danger btn-sm" onclick="removeQuestion(${newIndex})">
                    <i class="fas fa-trash"></i> Remove Question
                </button>
            </div>
        </div>
    `;
    
    questionsContainer.appendChild(newQuestionElement);
}

function saveGeneratedQuiz(quizData) {
    const currentUser = JSON.parse(localStorage.getItem('currentUser'));
    
    const quizzes = JSON.parse(localStorage.getItem('quizzes'));
    const newQuiz = {
        id: Date.now(),
        title: quizData.title,
        questions: quizData.questions,
        createdBy: currentUser.username,
        createdAt: new Date().toISOString()
    };
    
    quizzes.push(newQuiz);
    localStorage.setItem('quizzes', JSON.stringify(quizzes));
    alert('Quiz saved successfully!');
    showTeacherDashboard();
} 