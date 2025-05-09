import cv2
import numpy as np
import os
import json
import argparse

def detectar_regiao_video_central(video_path, sample_frames=30, threshold=30):
    cap = cv2.VideoCapture(video_path)
    frames = []
    total_frames = int(cap.get(cv2.CAP_PROP_FRAME_COUNT))

    if total_frames == 0:
        return None

    step = max(1, total_frames // sample_frames)
    count = 0

    while True:
        ret, frame = cap.read()
        if not ret:
            break
        if count % step == 0:
            gray = cv2.cvtColor(frame, cv2.COLOR_BGR2GRAY)
            frames.append(gray)
        count += 1
        if len(frames) >= sample_frames:
            break
    cap.release()

    if not frames:
        return None

    median_frame = np.median(frames, axis=0).astype(np.uint8)
    diff_stack = [cv2.absdiff(median_frame, f) for f in frames]
    diff_sum = np.sum(diff_stack, axis=0).astype(np.uint8)
    _, diff_thresh = cv2.threshold(diff_sum, threshold, 255, cv2.THRESH_BINARY)

    contours, _ = cv2.findContours(diff_thresh, cv2.RETR_EXTERNAL, cv2.CHAIN_APPROX_SIMPLE)
    if not contours:
        return None

    largest_contour = max(contours, key=cv2.contourArea)
    x, y, w, h = cv2.boundingRect(largest_contour)
    return x, y, w, h

def processar_pasta_videos(pasta):
    resultados = {}
    for nome_arquivo in os.listdir(pasta):
        if nome_arquivo.lower().endswith(".mp4"):
            caminho_completo = os.path.join(pasta, nome_arquivo)
            print(f"Processando: {nome_arquivo}")
            regiao = detectar_regiao_video_central(caminho_completo)
            if regiao:
                resultados[nome_arquivo] = {
                    "x": regiao[0],
                    "y": regiao[1],
                    "width": regiao[2],
                    "height": regiao[3]
                }
            else:
                resultados[nome_arquivo] = "Região não detectada"
    return resultados

if __name__ == "__main__":
    parser = argparse.ArgumentParser()
    parser.add_argument("--input", required=True, help="Diretório dos vídeos")
    parser.add_argument("--output", required=True, help="Caminho do JSON de saída")
    args = parser.parse_args()

    resultado = processar_pasta_videos(args.input)

    with open(args.output, "w", encoding="utf-8") as f:
        json.dump(resultado, f, indent=4, ensure_ascii=False)

    print(f"\nDetecção concluída. Resultados salvos em: {args.output}")
