import { InferenceClient } from "@huggingface/inference";

const client = new InferenceClient(process.env.HUGGING_FACE_TOKEN);

const sendImageToHuggingFace = async (imageUrl: string) => {
  try {
    const response = await fetch(imageUrl);
    const imageBlob = await response.blob();

    const data = await client.objectDetection({
      provider: "hf-inference",
      model: "facebook/detr-resnet-50",
      inputs: imageBlob,
    });

    return {
      success: true,
      data,
    };
  } catch (err) {
    return {
      success: false,
      error: err instanceof Error ? err.message : "An unknown error occurred",
    };
  }
};

const main = async () => {
  if (!process.env.HUGGING_FACE_TOKEN) {
    console.error("HUGGING_FACE_TOKEN is not set");
    return;
  }
  console.log("Trying out hugging face object detection...");
  const imageUrl =
    "https://upload.wikimedia.org/wikipedia/en/e/e1/Getting_Things_Done.jpg";
  const result = await sendImageToHuggingFace(imageUrl);
  if (result.success) {
    console.log(`Success:\n${JSON.stringify(result.data, null, 2)}`);
  } else {
    console.error(`Error: ${result.error}`);
  }
};

main();
