// ===================================
// SIMILARITY.JS - Similarity Finder
// ===================================

document.addEventListener('DOMContentLoaded', () => {
    initializeSimilarity();
});

// ===================================
// INITIALIZE
// ===================================

function initializeSimilarity() {
    const similarityForm = document.getElementById('similarityForm');
    const threshold = document.getElementById('threshold');
    const thresholdValue = document.getElementById('thresholdValue');

    if (similarityForm) {
        similarityForm.addEventListener('submit', findSimilarQuestions);
    }

    if (threshold) {
        threshold.addEventListener('input', (e) => {
            if (thresholdValue) {
                thresholdValue.textContent = e.target.value;
            }
        });
    }
}

// ===================================
// FIND SIMILAR QUESTIONS
// ===================================

async function findSimilarQuestions(e) {
    e.preventDefault();

    const searchQuery = document.getElementById('searchQuery')?.value;
    const threshold = parseInt(document.getElementById('threshold')?.value || 70);
    const maxResults = parseInt(document.getElementById('maxResults')?.value || 10);

    if (!searchQuery) {
        showToast('Please enter a question', 'warning', 'Warning');
        return;
    }

    try {
        showLoading(true);

        const data = await fetchAPI('/ai/similarity', {
            method: 'POST',
            body: JSON.stringify({
                question: searchQuery,
                threshold,
                maxResults
            })
        });

        if (data && data.success && data.data.results.length > 0) {
            displayResults(data.data.results);
            document.getElementById('resultsSection').style.display = 'block';
            document.getElementById('noResults').style.display = 'none';
        } else {
            document.getElementById('resultsSection').style.display = 'none';
            document.getElementById('noResults').style.display = 'block';
            showToast('No similar questions found', 'info', 'Info');
        }
    } catch (error) {
        console.error('Error finding similar questions:', error);
        showToast('Error finding similar questions', 'danger', 'Error');
    } finally {
        showLoading(false);
    }
}

// ===================================
// DISPLAY RESULTS
// ===================================

function displayResults(results) {
    const resultsContainer = document.getElementById('similarityResults');
    const resultCount = document.getElementById('resultCount');

    resultCount.textContent = results.length;

    resultsContainer.innerHTML = results.map((result, index) => `
        <div class="glassmorphic p-4 mb-3">
            <div class="row align-items-start">
                <div class="col">
                    <h6 class="mb-2">
                        <span class="badge bg-primary me-2">Similarity: ${(result.similarity * 100).toFixed(1)}%</span>
                        ${result.questionText.substring(0, 80)}...
                    </h6>
                    <p class="text-light mb-2">
                        <small>
                            <i class="fas fa-book"></i> ${result.subject} | 
                            <i class="fas fa-chart-line"></i> ${result.difficulty}
                        </small>
                    </p>
                    <p class="text-light mb-2">${result.questionText}</p>
                </div>
                <div class="col-auto">
                    <button class="btn btn-sm btn-info" onclick="viewQuestionDetails('${result._id}')">
                        <i class="fas fa-eye"></i> View
                    </button>
                    <button class="btn btn-sm btn-warning" onclick="mergeWithQuestion('${result._id}')">
                        <i class="fas fa-compress"></i> Merge
                    </button>
                </div>
            </div>

            <!-- Options Display -->
            <div class="mt-3">
                <strong>Options:</strong>
                <ul class="mb-0 mt-2">
                    ${result.options.map(opt => `
                        <li class="text-light">${opt.letter}. ${opt.text}</li>
                    `).join('')}
                </ul>
            </div>

            <!-- Similarity Breakdown -->
            <div class="mt-3 p-2 bg-dark rounded">
                <small class="text-muted">
                    <strong>Semantic Similarity:</strong> ${(result.similarity * 100).toFixed(1)}%
                </small>
            </div>
        </div>
    `).join('');

    // Setup pagination if needed
    if (results.length > 10) {
        setupPagination(results);
    }
}

// ===================================
// ACTIONS
// ===================================

function viewQuestionDetails(questionId) {
    window.location.href = `/questions.html?viewId=${questionId}`;
}

async function mergeWithQuestion(questionId) {
    if (!confirm('This will merge the similar question with the original. Continue?')) return;

    try {
        showLoading(true);
        const originalId = document.getElementById('originalQuestionId')?.value;

        const data = await fetchAPI('/questions/merge', {
            method: 'POST',
            body: JSON.stringify({
                originalId,
                duplicateId: questionId
            })
        });

        if (data && data.success) {
            showToast('Questions merged successfully', 'success', 'Success');
            // Reload results
            document.getElementById('similarityForm').dispatchEvent(new Event('submit'));
        }
    } catch (error) {
        showToast('Error merging questions', 'danger', 'Error');
    } finally {
        showLoading(false);
    }
}

// ===================================
// PAGINATION
// ===================================

function setupPagination(results) {
    const pagination = document.getElementById('pagination');
    if (!pagination) return;

    const itemsPerPage = 10;
    const totalPages = Math.ceil(results.length / itemsPerPage);

    pagination.innerHTML = '';

    for (let i = 1; i <= totalPages; i++) {
        const li = document.createElement('li');
        li.className = 'page-item';
        if (i === 1) li.classList.add('active');

        li.innerHTML = `<a class="page-link" href="#" onclick="showPage(${i}, ${itemsPerPage})">${i}</a>`;
        pagination.appendChild(li);
    }
}

function showPage(page, itemsPerPage) {
    // Implementation for pagination if needed
}
