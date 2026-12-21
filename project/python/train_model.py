"""
AI-Based Fake Review Detection Model
=====================================
College Mini Project — NLP + Machine Learning

This script trains a Logistic Regression classifier on a dataset of
real and fake product reviews using TF-IDF features and linguistic
cues. It saves the trained model as a pickle file for inference.

Requirements:
    pip install scikit-learn pandas numpy nltk

Usage:
    python train_model.py

The script generates a synthetic training dataset if no CSV is found,
trains the model, evaluates it, and saves it to models/fake_review_model.pkl
"""

import os
import re
import pickle
import random
import string

import numpy as np
import pandas as pd
from sklearn.feature_extraction.text import TfidfVectorizer
from sklearn.linear_model import LogisticRegression
from sklearn.model_selection import train_test_split, cross_val_score
from sklearn.metrics import classification_report, accuracy_score, confusion_matrix
from sklearn.pipeline import Pipeline

# ──────────────────────────────────────────────────────────
# 1. Generate Synthetic Training Data
# ──────────────────────────────────────────────────────────

FAKE_TEMPLATES = [
    "Absolutely amazing product! Best purchase ever! Highly recommend to everyone!",
    "Incredible! Life-changing! I can't live without this! Must buy!",
    "This is the best product in the world! Phenomenal quality! 5 stars!",
    "Unbelievable value! Game-changer! Everyone needs this product!",
    "Perfect in every way! Flawless! The greatest product ever made!",
    "Wow! Just wow! Amazing amazing amazing! So incredible!",
    "Best product EVER!!! Hands down the best! Nothing compares!",
    "Revolutionary! Mind-blowing! Extraordinary! Simply the best!",
    "OMG this is incredible!!! Best thing I ever bought!!! Love it!!!",
    "Fantastic product! Superb quality! Magnificent! 5 stars all the way!",
    "This product changed my life! Absolutely the best! Can't recommend enough!",
    "Amazing quality! Great price! Fast shipping! Best ever! Buy now!",
    "Incredible product! Unbeatable price! Must have! 10/10 would recommend!",
    "The best of the best! Phenomenal! Outstanding! Simply brilliant!",
    "Love love love this! So amazing! Perfect! Everyone should get one!",
]

REAL_TEMPLATES = [
    "The battery life is decent, lasts about 6 hours with moderate use. The screen quality is good for the price, though colors could be more vibrant. Overall a reasonable purchase for the price point.",
    "I've been using this for about 3 weeks now. The material feels a bit cheap but it works as expected. Shipping took 5 days which was acceptable. The size runs slightly small.",
    "After 2 months of use, the product still works fine. The warranty process was straightforward when I had an issue. The weight is lighter than expected. Decent value for money.",
    "The camera quality is average at best. However, the battery lasts a full day which is nice. The price was reasonable compared to other options. I returned the first one due to a defective screen but the replacement has been fine.",
    "I bought this last month. The texture is smooth and the fit is comfortable. It's not the best quality I've seen but adequate for everyday use. The color is slightly different from the photo.",
    "The sound quality is good but not exceptional. Setup was easy following the instructions. After a week of use, I notice the volume could be louder. Fairly decent product for the price.",
    "Received this 2 weeks ago. Packaging was well done. The durability seems okay so far. The performance is slightly below what I expected but it gets the job done. Customer service was helpful when I had questions.",
    "The material is okay, not great. It broke after 4 months which was disappointing. The price was overpriced for the quality. Would not buy again at full price but might consider on sale.",
    "I initially liked this product. The weight is good and the size is accurate. After a few weeks though, I noticed some wear. The warranty covered it though. Overall, a mediocre experience.",
    "The flavor is decent but could be better. The smell is a bit strong initially. I've been using it for a month and it's acceptable. Not worth the full price but works as described.",
    "Shipping was fast, arrived in 2 days. The instructions were clear and installation took about 20 minutes. The build quality is average. It works but I expected better for this price range.",
    "The screen resolution is good. Battery drains a bit faster than advertised. After 3 months, no major issues. The return process was easy when I needed a replacement for a different color.",
    "I've had this for about a year now. It's been reliable for the most part. The texture is nice and it's held up reasonably well. My only complaint is the packaging was damaged on arrival.",
    "Decent product for everyday use. The color matches the photo. The firmness is adequate. It's not exceptional but does what it says. Price was fair compared to similar items I looked at.",
    "The delivery was on time. Quality is acceptable but not outstanding. I had an issue with the first unit but customer service sent a replacement quickly. Overall, a mixed experience.",
]


def generate_dataset(n_samples=2000):
    """Generate a balanced synthetic dataset of fake and real reviews."""
    reviews = []
    labels = []

    fake_modifiers = [
        "Really amazing! ", "So incredible! ", "Absolutely fantastic! ",
        "Truly unbelievable! ", "Just perfect! ", "Wow amazing! ",
        "Love it so much! ", "Best thing ever! ", "Incredible product! ",
        "Amazing amazing! ",
    ]

    real_contexts = [
        "I bought this product. ", "After using this for a while. ",
        "I've been using this product. ", "Got this last month. ",
        "I ordered this online. ", "This was a gift. ",
        "I purchased this for daily use. ", "Received this as a replacement. ",
        "I've had this for a few weeks. ", "This is my second purchase. ",
    ]

    for _ in range(n_samples // 2):
        # Generate fake review with some variation
        template = random.choice(FAKE_TEMPLATES)
        modifier = random.choice(fake_modifiers)
        # Sometimes add random exclamation clusters
        if random.random() > 0.5:
            template += "!!!"
        fake_review = (modifier + template).strip()
        reviews.append(fake_review)
        labels.append(1)  # 1 = fake

        # Generate real review with some variation
        template = random.choice(REAL_TEMPLATES)
        context = random.choice(real_contexts)
        # Sometimes trim or extend
        if random.random() > 0.7:
            sentences = template.split('. ')
            template = '. '.join(sentences[:2]) + '.'
        real_review = (context + template).strip()
        reviews.append(real_review)
        labels.append(0)  # 0 = real

    df = pd.DataFrame({'review': reviews, 'label': labels})
    df = df.sample(frac=1, random_state=42).reset_index(drop=True)
    return df


# ──────────────────────────────────────────────────────────
# 2. Feature Engineering
# ──────────────────────────────────────────────────────────

def count_exclamation(text):
    return len(re.findall(r'!', text))


def count_allcaps(text):
    words = text.split()
    return sum(1 for w in words if len(w) > 2 and w.isupper())


def count_first_person(text):
    first_person = ['i', 'me', 'my', 'mine', 'myself', 'we', 'our', 'us']
    words = re.findall(r'\b\w+\b', text.lower())
    return sum(1 for w in words if w in first_person)


def extract_linguistic_features(texts):
    """Extract hand-crafted linguistic features to complement TF-IDF."""
    features = []
    for text in texts:
        word_count = len(text.split())
        feats = {
            'exclamation_count': count_exclamation(text),
            'allcaps_count': count_allcaps(text),
            'first_person_count': count_first_person(text),
            'word_count': word_count,
            'avg_word_length': np.mean([len(w) for w in text.split()]) if word_count > 0 else 0,
            'exclamation_ratio': count_exclamation(text) / max(word_count, 1),
            'allcaps_ratio': count_allcaps(text) / max(word_count, 1),
            'first_person_ratio': count_first_person(text) / max(word_count, 1),
        }
        features.append(feats)
    return pd.DataFrame(features)


# ──────────────────────────────────────────────────────────
# 3. Model Training
# ──────────────────────────────────────────────────────────

def train_model():
    print("=" * 60)
    print("  AI-BASED FAKE REVIEW DETECTOR — MODEL TRAINING")
    print("=" * 60)
    print()

    # Load or generate data
    data_path = "data/reviews.csv"
    if os.path.exists(data_path):
        print(f"[1/5] Loading dataset from {data_path}...")
        df = pd.read_csv(data_path)
    else:
        print("[1/5] No dataset found. Generating synthetic training data...")
        df = generate_dataset(n_samples=2000)
        os.makedirs("data", exist_ok=True)
        df.to_csv(data_path, index=False)
        print(f"      Generated {len(df)} samples and saved to {data_path}")

    print(f"      Dataset size: {len(df)} reviews")
    print(f"      Fake reviews: {df['label'].sum()} | Real reviews: {len(df) - df['label'].sum()}")
    print()

    # Split data
    print("[2/5] Splitting data into train/test sets...")
    X_train, X_test, y_train, y_test = train_test_split(
        df['review'], df['label'], test_size=0.2, random_state=42, stratify=df['label']
    )
    print(f"      Training: {len(X_train)} | Testing: {len(X_test)}")
    print()

    # Create TF-IDF + Logistic Regression pipeline
    print("[3/5] Building NLP pipeline (TF-IDF + Logistic Regression)...")
    tfidf = TfidfVectorizer(
        max_features=5000,
        ngram_range=(1, 2),
        stop_words='english',
        min_df=2,
        max_df=0.95,
    )
    classifier = LogisticRegression(
        C=1.0,
        solver='liblinear',
        random_state=42,
        max_iter=1000,
    )
    pipeline = Pipeline([
        ('tfidf', tfidf),
        ('classifier', classifier),
    ])

    # Train
    print("[4/5] Training model...")
    pipeline.fit(X_train, y_train)

    # Evaluate
    print()
    print("[5/5] Evaluating model...")
    y_pred = pipeline.predict(X_test)
    accuracy = accuracy_score(y_test, y_pred)
    print(f"      Accuracy: {accuracy:.4f} ({accuracy*100:.2f}%)")
    print()

    # Cross-validation
    cv_scores = cross_val_score(pipeline, df['review'], df['label'], cv=5, scoring='accuracy')
    print(f"      5-Fold Cross-Validation: {cv_scores.mean():.4f} (+/- {cv_scores.std():.4f})")
    print()

    # Classification report
    print("      Classification Report:")
    print("      " + "-" * 50)
    report = classification_report(y_test, y_pred, target_names=['Real', 'Fake'], output_dict=False)
    for line in report.split('\n'):
        print(f"      {line}")
    print()

    # Confusion matrix
    cm = confusion_matrix(y_test, y_pred)
    print("      Confusion Matrix:")
    print(f"      " + "-" * 30)
    print(f"      True Real  → Predicted Real: {cm[0][0]:4d} | Predicted Fake: {cm[0][1]:4d}")
    print(f"      True Fake  → Predicted Real: {cm[1][0]:4d} | Predicted Fake: {cm[1][1]:4d}")
    print()

    # Extract top features
    feature_names = tfidf.get_feature_names_out()
    coefficients = classifier.coef_[0]
    top_fake_idx = np.argsort(coefficients)[-10:][::-1]
    top_real_idx = np.argsort(coefficients)[:10]

    print("      Top 10 words indicating FAKE reviews:")
    for idx in top_fake_idx:
        print(f"        {feature_names[idx]:25s} (weight: {coefficients[idx]:.4f})")
    print()
    print("      Top 10 words indicating REAL reviews:")
    for idx in top_real_idx:
        print(f"        {feature_names[idx]:25s} (weight: {coefficients[idx]:.4f})")
    print()

    # Save model
    model_dir = "models"
    os.makedirs(model_dir, exist_ok=True)
    model_path = os.path.join(model_dir, "fake_review_model.pkl")
    with open(model_path, 'wb') as f:
        pickle.dump({
            'pipeline': pipeline,
            'accuracy': accuracy,
            'cv_scores': cv_scores,
        }, f)
    print(f"      Model saved to: {model_path}")
    print()
    print("=" * 60)
    print("  TRAINING COMPLETE — Model is ready for inference!")
    print("=" * 60)

    return pipeline, accuracy


# ──────────────────────────────────────────────────────────
# 4. Inference Function (for testing)
# ──────────────────────────────────────────────────────────

def predict_review(text, model_path="models/fake_review_model.pkl"):
    """Predict whether a review is fake or real."""
    with open(model_path, 'rb') as f:
        model_data = pickle.load(f)
    pipeline = model_data['pipeline']

    prediction = pipeline.predict([text])[0]
    probability = pipeline.predict_proba([text])[0]

    label = "FAKE" if prediction == 1 else "REAL"
    confidence = max(probability) * 100

    return {
        'label': label,
        'confidence': round(confidence, 2),
        'fake_probability': round(probability[1] * 100, 2),
        'real_probability': round(probability[0] * 100, 2),
    }


# ──────────────────────────────────────────────────────────
# 5. Main
# ──────────────────────────────────────────────────────────

if __name__ == "__main__":
    model, acc = train_model()

    # Quick test with sample reviews
    print()
    print("  SAMPLE PREDICTIONS:")
    print("  " + "-" * 50)

    test_reviews = [
        "Amazing product! Best ever! Highly recommend! Must buy!!!",
        "I've used this for 3 weeks. Battery lasts 6 hours. Price was reasonable but screen could be brighter.",
    ]

    for review in test_reviews:
        result = predict_review(review)
        print(f"  Review: {review[:60]}...")
        print(f"  Result: {result['label']} (confidence: {result['confidence']}%)")
        print()
