from flask import Flask, render_template, request, jsonify, redirect, url_for, flash
import sqlite3
import pandas as pd
import numpy as np
import scipy.stats as stats
from sklearn.linear_model import LinearRegression
from sklearn.decomposition import PCA
from sklearn.cluster import KMeans
from datetime import datetime
import os
import json

app = Flask(__name__)
app.secret_key = 'urbanpulse_secret_key_2026'

DB_FILE = 'urbanpulse.db'

def get_db_connection():
    conn = sqlite3.connect(DB_FILE)
    conn.row_factory = sqlite3.Row
    return conn

def init_db():
    conn = get_db_connection()
    conn.execute('''
        CREATE TABLE IF NOT EXISTS cities (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            city_name TEXT NOT NULL,
            country TEXT NOT NULL,
            population INTEGER,
            surface_km2 REAL,
            densite REAL,
            indice_pollution REAL,
            espaces_verts_pct REAL,
            transport_score REAL,
            cout_vie_index REAL,
            taux_criminalite REAL,
            hopitaux_per_100k REAL,
            ecoles_per_10k REAL,
            satisfaction_globale REAL,
            temperature_moy REAL,
            precipitations_mm REAL,
            pib_par_habitant REAL,
            taux_chomage REAL,
            date_collecte TEXT
        )
    ''')
    conn.commit()
    conn.close()

init_db()

NUMERIC_COLUMNS = [
    'population', 'surface_km2', 'densite', 'indice_pollution', 'espaces_verts_pct',
    'transport_score', 'cout_vie_index', 'taux_criminalite', 'hopitaux_per_100k',
    'ecoles_per_10k', 'satisfaction_globale', 'temperature_moy', 'precipitations_mm',
    'pib_par_habitant', 'taux_chomage'
]

@app.route('/')
def index():
    return render_template('index.html')

@app.route('/collect', methods=['GET', 'POST'])
def collect():
    if request.method == 'POST':
        try:
            data = request.form
            densite = float(data['population']) / float(data['surface_km2']) if float(data['surface_km2']) > 0 else 0
            
            conn = get_db_connection()
            conn.execute('''
                INSERT INTO cities (
                    city_name, country, population, surface_km2, densite, indice_pollution,
                    espaces_verts_pct, transport_score, cout_vie_index, taux_criminalite,
                    hopitaux_per_100k, ecoles_per_10k, satisfaction_globale, temperature_moy,
                    precipitations_mm, pib_par_habitant, taux_chomage, date_collecte
                ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
            ''', (
                data['city_name'], data['country'], data['population'], data['surface_km2'], densite,
                data['indice_pollution'], data['espaces_verts_pct'], data['transport_score'],
                data['cout_vie_index'], data['taux_criminalite'], data['hopitaux_per_100k'],
                data['ecoles_per_10k'], data['satisfaction_globale'], data['temperature_moy'],
                data['precipitations_mm'], data['pib_par_habitant'], data['taux_chomage'],
                datetime.now().isoformat()
            ))
            conn.commit()
            conn.close()
            flash('Ville ajoutée avec succès!', 'success')
            return redirect(url_for('dashboard'))
        except Exception as e:
            flash(f'Erreur lors de la sauvegarde : {str(e)}', 'error')
    
    return render_template('collect.html')

@app.route('/import', methods=['GET', 'POST'])
def import_data():
    if request.method == 'POST':
        if 'file' not in request.files:
            flash('Aucun fichier uploadé.', 'error')
            return redirect(request.url)
        file = request.files['file']
        if file.filename == '':
            flash('Aucun fichier sélectionné.', 'error')
            return redirect(request.url)
            
        try:
            df = pd.read_csv(file) if file.filename.endswith('.csv') else pd.read_excel(file)
            
            # Clean and Insert
            conn = get_db_connection()
            count = 0
            for _, row in df.iterrows():
                try:
                    densite = float(row.get('population', 0)) / float(row.get('surface_km2', 1))
                    conn.execute('''
                        INSERT INTO cities (city_name, country, population, surface_km2, densite, 
                        indice_pollution, espaces_verts_pct, transport_score, cout_vie_index, 
                        taux_criminalite, hopitaux_per_100k, ecoles_per_10k, satisfaction_globale, 
                        temperature_moy, precipitations_mm, pib_par_habitant, taux_chomage, date_collecte)
                        VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
                    ''', (
                        row['city_name'], row['country'], row.get('population', 0), row.get('surface_km2', 0), densite,
                        row.get('indice_pollution', 0), row.get('espaces_verts_pct', 0), row.get('transport_score', 0),
                        row.get('cout_vie_index', 0), row.get('taux_criminalite', 0), row.get('hopitaux_per_100k', 0),
                        row.get('ecoles_per_10k', 0), row.get('satisfaction_globale', 0), row.get('temperature_moy', 0),
                        row.get('precipitations_mm', 0), row.get('pib_par_habitant', 0), row.get('taux_chomage', 0),
                        datetime.now().isoformat()
                    ))
                    count += 1
                except Exception:
                    pass
            conn.commit()
            conn.close()
            flash(f'{count} villes importées avec succès.', 'success')
            return redirect(url_for('dashboard'))
        except Exception as e:
            flash(f'Erreur format fichier : {str(e)}', 'error')
            
    return render_template('import_data.html')

@app.route('/dashboard')
def dashboard():
    conn = get_db_connection()
    cities = conn.execute('SELECT * FROM cities').fetchall()
    conn.close()
    if not cities:
        flash('Aucune donnée disponible. Veuillez ajouter des villes.', 'info')
    return render_template('dashboard.html')

@app.route('/analysis')
def analysis():
    return render_template('analysis.html')

@app.route('/api/data')
def get_data():
    conn = get_db_connection()
    cities = conn.execute('SELECT * FROM cities').fetchall()
    conn.close()
    return jsonify([dict(ix) for ix in cities])

@app.route('/api/stats')
def get_stats():
    conn = get_db_connection()
    df = pd.read_sql_query("SELECT * from cities", conn)
    conn.close()
    
    if df.empty:
        return jsonify({'error': 'No data'})
        
    stats_data = {}
    for col in NUMERIC_COLUMNS:
        if col in df.columns:
            series = df[col].dropna()
            if len(series) > 0:
                stats_data[col] = {
                    'n': len(series),
                    'mean': float(series.mean()),
                    'median': float(series.median()),
                    'mode': float(series.mode()[0]) if not series.mode().empty else None,
                    'std': float(series.std()),
                    'variance': float(series.var()),
                    'min': float(series.min()),
                    'max': float(series.max()),
                    'range': float(series.max() - series.min()),
                    'q1': float(series.quantile(0.25)),
                    'q2': float(series.quantile(0.50)),
                    'q3': float(series.quantile(0.75)),
                    'iqr': float(series.quantile(0.75) - series.quantile(0.25)),
                    'cv': float((series.std() / series.mean()) * 100) if series.mean() != 0 else 0,
                    'skewness': float(series.skew()),
                    'kurtosis': float(series.kurtosis())
                }

    return jsonify(stats_data)

@app.route('/export/csv')
def export_csv():
    conn = get_db_connection()
    df = pd.read_sql_query("SELECT * from cities", conn)
    conn.close()
    
    csv_str = df.to_csv(index=False)
    from flask import Response
    return Response(
        csv_str,
        mimetype="text/csv",
        headers={"Content-disposition": "attachment; filename=urbanpulse_export.csv"}
    )

@app.route('/about')
def about():
    return render_template('about.html')

@app.route('/load-sample')
def load_sample():
    try:
        df = pd.read_csv('sample_data/sample_cities.csv')
        conn = get_db_connection()
        for _, row in df.iterrows():
            conn.execute('''
                INSERT INTO cities (city_name, country, population, surface_km2, densite, 
                indice_pollution, espaces_verts_pct, transport_score, cout_vie_index, 
                taux_criminalite, hopitaux_per_100k, ecoles_per_10k, satisfaction_globale, 
                temperature_moy, precipitations_mm, pib_par_habitant, taux_chomage, date_collecte)
                VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
            ''', tuple([row.get(col, 0) for col in ['city_name', 'country'] + NUMERIC_COLUMNS] + [datetime.now().isoformat()]))
        conn.commit()
        conn.close()
        flash('Données exemple chargées', 'success')
    except Exception as e:
        flash(str(e), 'error')
    return redirect(url_for('dashboard'))

if __name__ == '__main__':
    app.run(debug=True, port=int(os.environ.get('PORT', 5000)))
