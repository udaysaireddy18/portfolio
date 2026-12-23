# Replacing assets

The easiest way is `/admin`. These are the file-based equivalents.

| What | Now | To replace |
| --- | --- | --- |
| Portrait | The U monogram | Admin, Profile. Or put a file in `public` and set `portraitUrl` in `src/config/content.ts`. It also becomes the particle portrait. A plain background works best |
| Photographs | Seven AI-generated samples, labelled as samples | Admin, Photographs. Or put images in a folder and run `node scripts/process-samples.mjs folder`, then edit `photos` and set `sample: false` |
| Before and after | A flattened copy of a sample | Give a photograph an unedited version |
| Résumé | Generated from the content at `/api/resume` | Admin, Profile, or set `resumeUrl` |
| Google Cloud certificate | Text and a verification link | Admin, Certificates: add the PDF, image and date |
| App icons | The U monogram | Edit `scripts/make-icons.mjs` and run it |
| Transformer model | 12,000 parameters, 320 sentences | Edit the corpus in `tools/train_tiny_transformer.py` and run it |

Never upload a photograph you did not take. The gallery presents every non-sample image as yours.
