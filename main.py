import cv2
from ultralytics import YOLO

# CONFIG
TARGET_CLASS = "bottle"

model = YOLO("yolov8n.pt")
cap = cv2.VideoCapture(0)

current_count = 0
confirmed_counts = []

while True:
    ret, frame = cap.read()
    if not ret:
        break

    results = model(frame)

    count = 0

    for r in results:
        boxes = r.boxes
        names = r.names

        for box in boxes:
            cls_id = int(box.cls[0])
            class_name = names[cls_id]

            if class_name == TARGET_CLASS:
                count += 1

    current_count = count

    annotated_frame = results[0].plot()

    # Mostrar conteo actual
    cv2.putText(
        annotated_frame,
        f"{TARGET_CLASS}: {current_count}",
        (20, 50),
        cv2.FONT_HERSHEY_SIMPLEX,
        1.2,
        (0, 255, 0),
        3,
    )

    cv2.putText(
        annotated_frame,
        "Press C = Confirm | R = Reset | Q = Quit",
        (20, 100),
        cv2.FONT_HERSHEY_SIMPLEX,
        0.7,
        (255, 255, 255),
        2,
    )

    cv2.imshow("GoCountMate", annotated_frame)

    key = cv2.waitKey(1) & 0xFF

    if key == ord("c"):
        print(f"✅ Confirmed: {current_count}")
        confirmed_counts.append(current_count)

    elif key == ord("r"):
        confirmed_counts = []
        print("🔄 Reset counts")

    elif key == ord("q"):
        break

cap.release()
cv2.destroyAllWindows()

print("\n📝 Final confirmed counts:", confirmed_counts)