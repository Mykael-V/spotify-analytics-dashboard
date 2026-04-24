# Script para baixar o dataset do Spotify do Kaggle
# Coloque o dataset.csv na pasta 'public/' do projeto

# OPÇÃO 1: Se você já tem o dataset original, copie para public/
# Copy-Item "C:\caminho\para\dataset.csv" ".\public\dataset.csv"

# OPÇÃO 2: Baixar via Kaggle API
# pip install kaggle
# kaggle datasets download -d maharshipandya/-spotify-tracks-dataset
# Extrair e mover o CSV para public/

# OPÇÃO 3: Baixar manualmente em
# https://www.kaggle.com/datasets/maharshipandya/-spotify-tracks-dataset

print("Para usar o dataset real (114K tracks):")
print("1. Baixe de: https://www.kaggle.com/datasets/maharshipandya/-spotify-tracks-dataset")
print("2. Copie o arquivo CSV para: public/dataset.csv")
print("3. Clique em 'Load Demo Dataset' no dashboard")
print("   (ele vai detectar e usar o arquivo local automaticamente)")
