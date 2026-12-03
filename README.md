# Student Performance Analyzer

A responsive web application that explores student exam-performance statistics and predicts an estimated mathematics score using a Decision Tree Regressor trained in Google Colab.

## Project features

- Dataset overview with mathematics, reading and writing averages.
- Model evaluation metrics: MAE 4.90, RMSE 6.35 and R² 0.8343.
- Student input form with validation.
- JavaScript prediction using the trained `model.json` tree parameters.
- Performance categories: Needs Improvement (0–49), Developing (50–64), Proficient (65–79), Excellent (80–100).
- Responsive forest-green, sage and warm-beige interface.
- No model training occurs in the browser.

## Technologies

- Python, Pandas, NumPy, Matplotlib and Seaborn
- Scikit-learn (DecisionTreeRegressor, OneHotEncoder and Pipeline)
- HTML, CSS and JavaScript
- Google Colab and GitHub Pages

## Folder structure

```text
Student_Performance_Analyzer/
├── index.html
├── style.css
├── script.js
├── model.json
├── README.md
├── .gitignore
└── screenshots/
    └── README.md
```

## Run locally on macOS

1. Extract the ZIP file.
2. Open the extracted `Student_Performance_Analyzer` folder in VS Code.
3. Open Terminal in VS Code (`Terminal` → `New Terminal`).
4. Start a local server from the project folder:

   ```bash
   python3 -m http.server 8000
   ```

5. Open this address in your browser:

   `http://localhost:8000`

6. To stop the server, return to Terminal and press `Control + C`.

**Important:** Do not open `index.html` by double-clicking it. Browsers commonly block `fetch()` for local JSON files when opened using the `file://` protocol. Use a local server.

## Model and prediction details

The original Kaggle CSV was explored and cleaned in Google Colab. A Decision Tree Regressor was trained with an 80/20 train-test split and a preprocessing pipeline:

- Categorical features: gender, race/ethnicity, parental level of education, lunch, test preparation course.
- Numerical features: reading score and writing score.
- Target: math score.

The fitted OneHotEncoder category order and trained decision-tree arrays are stored in `model.json`. `script.js` applies the same one-hot feature order and follows the exported tree's thresholds and leaf values to make predictions.

The JSON file is the **trained model**, not the original dataset. The CSV is not required to run the frontend.

The displayed dataset averages and model metrics come from the Colab analysis performed for this project. The dashboard uses these aggregate values; it does not contain individual student records.

## Example test input

Try a sample record:

- Gender: female
- Race / ethnicity: group C
- Parental education: some college
- Lunch: standard
- Test preparation: completed
- Reading score: 90
- Writing score: 88

The prediction is calculated from the supplied trained model. Your result should be shown in the prediction panel.

## Validation tests

- Leave a required dropdown empty: the app should ask you to complete all fields.
- Leave either score blank: the app should ask for both scores.
- Enter a score below 0 or above 100: the app should show a validation message.
- Temporarily rename `model.json` and refresh: the app should show a model-loading error. Restore the filename afterward.

## Screenshots

Add screenshots of the dashboard and a successful prediction to the `screenshots/` folder, then embed them here, for example:

```markdown
![Dashboard](screenshots/dashboard.png)
![Prediction](screenshots/prediction.png)
```

## GitHub Pages

This is a static HTML/CSS/JavaScript project and can be hosted on GitHub Pages:

1. Push the project to a GitHub repository.
2. Open the repository's **Settings** → **Pages**.
3. Under **Build and deployment**, choose **Deploy from a branch**.
4. Select branch `main` and folder `/ (root)`, then save.
5. Wait for GitHub Pages to publish the site.
6. The published address will be shown in the Pages settings and usually follows:

   `https://YOUR-GITHUB-USERNAME.github.io/YOUR-REPOSITORY-NAME/`

The site needs `index.html`, `script.js`, `style.css` and `model.json` in the published root folder.

## Privacy and responsible use

- Do not upload private student records, credentials or API keys.
- This project uses an educational public dataset.
- Predictions are estimates from a small educational dataset and should not be used for high-stakes decisions about real students.
- The dataset contains demographic attributes. Model predictions may reflect patterns or biases in the source data; do not interpret them as a student's ability or potential.

## Dataset

Kaggle: [Students Performance in Exams](https://www.kaggle.com/datasets/spscientist/students-performance-in-exams)
