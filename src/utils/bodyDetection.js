import * as bodyPix from '@tensorflow-models/body-pix';
import '@tensorflow/tfjs';

export const detectUpperBody = async (imageElement) => {
  const net = await bodyPix.load();

  const segmentation = await net.segmentPerson(imageElement, {
    flipHorizontal: false,
    internalResolution: 'medium',
    segmentationThreshold: 0.7,
  });

  return segmentation;
};
