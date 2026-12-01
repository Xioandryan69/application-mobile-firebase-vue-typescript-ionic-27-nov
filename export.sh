#!/bin/bash

OUTPUT_FILE="source.txt"

# Réinitialiser le fichier
> "$OUTPUT_FILE"

echo "==================================================" >> "$OUTPUT_FILE"
echo "EXPORT COMPLET DU PROJET" >> "$OUTPUT_FILE"
echo "Date : $(date)" >> "$OUTPUT_FILE"
echo "Répertoire : $(pwd)" >> "$OUTPUT_FILE"
echo "==================================================" >> "$OUTPUT_FILE"
echo "" >> "$OUTPUT_FILE"

find . \
    \( \
        -path "./mobile/node_modules" -o \
        -path "./backend/node_modules" -o \
        -path "./mobile/dist" -o \
        -path "./target" -o \
        -path "./.git" \
    \) -prune \
    -o \
    \( \
        -name "*.java" -o \
        -name "*.xml" -o \
        -name "*.jsp" -o \
        -name "*.html" -o \
        -name "*.css" -o \
        -name "*.js" -o \
        -name "*.properties" -o \
        -name "*.ts" -o \
        -name "*.vue" -o \
        -name "*.scss" -o \
        -name "*.json" -o \
        -name "*.md" -o \
        -name "*.yml" -o \
        -name "*.sql" -o \
        -name "*.env" -o\
        -name "*.txt" \
    \) \
    -type f ! -name "$OUTPUT_FILE" | sort | while IFS= read -r file
do
    echo "" >> "$OUTPUT_FILE"
    echo "==================================================" >> "$OUTPUT_FILE"
    echo "FICHIER : $file" >> "$OUTPUT_FILE"
    echo "==================================================" >> "$OUTPUT_FILE"
    cat "$file" >> "$OUTPUT_FILE"
    echo "" >> "$OUTPUT_FILE"
done

echo "Export terminé dans $OUTPUT_FILE"