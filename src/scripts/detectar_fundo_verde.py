#!/usr/bin/env python3
import argparse
import cv2
import numpy as np
import json
import os
import sys

def detect_green_background(video_path):
    cap = cv2.VideoCapture(video_path)
    if not cap.isOpened():
        raise IOError(f"Não foi possível abrir o vídeo: {video_path}")
    ret, frame = cap.read()
    cap.release()
    if not ret:
        raise IOError(f"Não foi possível ler o primeiro frame de: {video_path}")

    # Converte BGR → HSV
    hsv = cv2.cvtColor(frame, cv2.COLOR_BGR2HSV)

    # Intervalo de verde (chroma key)
    lower_green = np.array([40, 40, 40])
    upper_green = np.array([80, 255, 255])
    mask = cv2.inRange(hsv, lower_green, upper_green)

    # Fecha pequenos buracos na máscara
    kernel = np.ones((15, 15), np.uint8)
    mask_closed = cv2.morphologyEx(mask, cv2.MORPH_CLOSE, kernel)

    # Encontra contornos
    contours, _ = cv2.findContours(mask_closed, cv2.RETR_EXTERNAL, cv2.CHAIN_APPROX_SIMPLE)
    if not contours:
        raise ValueError("Nenhuma área verde encontrada no frame.")

    # Maior área
    largest = max(contours, key=cv2.contourArea)
    x, y, w, h = cv2.boundingRect(largest)
    return {"x": int(x), "y": int(y), "width": int(w), "height": int(h)}

if __name__ == "__main__":
    parser = argparse.ArgumentParser()
    parser.add_argument('--base', type=str, default=os.path.dirname(os.path.abspath(__file__)), help='Base directory for the video file')
    args = parser.parse_args()

    video_file = os.path.join(args.base, "layout.mp4")
    output_file = os.path.join(args.base, "layout_coords.json")

    try:
        coords = detect_green_background(video_file)
        # Sobrescreve se já existir
        with open(output_file, "w") as f:
            json.dump(coords, f, indent=2, ensure_ascii=False)
        print(f"Coordenadas gravadas em: {output_file}")
    except Exception as e:
        print(f"Erro: {e}", file=sys.stderr)
        sys.exit(1)
