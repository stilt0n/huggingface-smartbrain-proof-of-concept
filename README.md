# Hugging Face Smart Brain Proof of Concept

I made this repo to investigate the viability of using Hugging Face in place of Clarifai in a Zero to Mastery project I did a long time ago called Smart Brain.

## Viability

> [!NOTE]
> tl;dr this looks very viable but the project might need to detect things besides faces

HuggingFace has a free tier and has an [inference api](https://huggingface.co/docs/inference-providers/en/index) where you can use models hosted on HuggingFace via api calls. So the setup is pretty similar to how Clarifai used to be.

These days generative AI is the popular thing so there aren't a lot of options for detection. But there are two. This demo uses [facebook/detr-resnet-50](https://huggingface.co/docs/inference-providers/tasks/object-detection) for image detection which is what the docs recommend.

The docs have a little playground where you can upload images and see bounding boxes. You might need to be signed in to see it.

There are $0.10 in free inference credits per month and I have confirmed you *do not* have to put any form of payment in. So far, I've spent less than $0.01 experimenting. So this model seems to be very cheap.

The one potential issue is that the easiest path here is using the resnet model, but that model does *not* label faces. But it *does* label people, and many other kinds of objects. For example, I get this output running on the image url in the example:

```json
[
  {
    "score": 0.9970505237579346,
    "label": "person",
    "box": {
      "xmin": 106,
      "ymin": 124,
      "xmax": 258,
      "ymax": 383
    }
  },
  {
    "score": 0.9993453621864319,
    "label": "tie",
    "box": {
      "xmin": 134,
      "ymin": 219,
      "xmax": 169,
      "ymax": 355
    }
  }
]
```

My AI friends think it might be possible to use a model that is *not* from the inference providers using some of HuggingFace's other serverless stuff, but I haven't tried and it may be less stable over time. But this may be one path to continue using *face detection* specifically.

Imo, object detection is still cool. There are tons of categories so students can customize *what* gets detected. And an interesting challenge exercise for students then would be to later detect an additional category and use a different colored bounding box for it.

## Setup and running this example

This is a super simple example. It uses the [Hugging Face Inference npm library](https://www.npmjs.com/package/@huggingface/inference)

I also chose to use Bun and TypeScript here. But I have Node instructions as well. Modern versions of both Node and Bun strip types automatically.

### Get your access token

- Go to [HuggingFace](https://huggingface.co/) and register for an account
- Go to [settings > access tokens](https://huggingface.co/settings/tokens) and create a new token
- Use a fine grained token and add "Make calls to Inference Providers" permission
- Create token and save somewhere you won't lose it


### Local setup

Create a `.env.local` file and add:

```
HUGGING_FACE_TOKEN=your-token-here
```

`.env` also works. For Bun you don't need to change anything because it will find both, for Node, change the `--env-file` argument below.


**If you're using Bun:**

- `bun install`
- `bun index.ts`

**If you're using Node 24+:**

- `npm install` (or your favorite package manager!)
- `node --env-file=.env.local index.ts`

**Older node versions:**

- Also use the `--experimental-strip-types` flag
- If you don't have that then upgrade Node!

## Notes on the code

The HuggingFace api for this takes the image as a `Blob` type. So if you want to use an image url string, then you need to convert it. The first lines of the `sendImageToHuggingFace` do that:

```ts
const response = await fetch(imageUrl);
const imageBlob = await response.blob();
```

> [!NOTE]
> I have no idea what happens if you pass a URL that is not an image. Validation here would be really easy though

The SDK also makes things really simple here. You just give the provider, the model, and inputs, which in this case is the single image blob:

```ts
const data = await client.objectDetection({
  provider: "hf-inference",
  model: "facebook/detr-resnet-50",
  inputs: imageBlog,
});
```

To get specific labels here (e.g. if you want to find all the people in an image):

```ts
const detectedPeople = data.filter((result) => result.label === "person");
const boxForFirstPerson = detectedPeople[0]?.box;
```

Having the box should be sufficient to replicate the old Clarifai logic.