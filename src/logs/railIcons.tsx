import type { Icon, IconProps } from '@phosphor-icons/react'

/* Product icons from the left rail that aren't in Phosphor (Insights, API Inventory, Design,
   Gateway). Paths copied from the visible layers of the rail in Figma (Metrics › Overview,
   "Frame 3506"); drawn in Phosphor's duotone style on the same 20×20 frame. The rest of the
   rail is plain Phosphor duotone. Same props as a Phosphor icon, so the rail can mix them. */

function railIcon(name: string, body: string) {
  const C = ({ size = 20, className }: IconProps) => (
    <svg width={size} height={size} viewBox="0 0 20 20" className={className} aria-hidden="true" dangerouslySetInnerHTML={{ __html: body }} />
  )
  C.displayName = name
  return C as unknown as Icon
}

export const InsightsIcon = railIcon('InsightsIcon',
  '<path transform="translate(1 2.49)" d="M 18.005 1.500 L 18.005 12.003 C 18.005 12.401 17.847 12.783 17.566 13.064 C 17.285 13.346 16.903 13.504 16.505 13.504 L 1.500 13.504 C 1.102 13.504 0.720 13.346 0.439 13.064 C 0.158 12.783 0 12.401 0 12.003 L 0 1.500 C 0 1.102 0.158 0.720 0.439 0.439 C 0.720 0.158 1.102 0 1.500 0 L 16.505 0 C 16.903 0 17.285 0.158 17.566 0.439 C 17.847 0.720 18.005 1.102 18.005 1.500 Z" fill="currentColor" opacity="0.2"/>' +
  '<path transform="translate(0.25 1.74)" d="M 17.255 0 L 2.250 0 C 1.653 0 1.081 0.237 0.659 0.659 C 0.237 1.081 0 1.653 0 2.250 L 0 12.754 C 0 13.351 0.237 13.923 0.659 14.345 C 1.081 14.767 1.653 15.004 2.250 15.004 L 17.255 15.004 C 17.852 15.004 18.425 14.767 18.847 14.345 C 19.269 13.923 19.506 13.351 19.506 12.754 L 19.506 2.250 C 19.506 1.653 19.269 1.081 18.847 0.659 C 18.425 0.237 17.852 0 17.255 0 Z M 18.005 12.754 C 18.005 12.953 17.926 13.144 17.786 13.284 C 17.645 13.425 17.454 13.504 17.255 13.504 L 2.250 13.504 C 2.051 13.504 1.860 13.425 1.720 13.284 C 1.579 13.144 1.500 12.953 1.500 12.754 L 1.500 2.250 C 1.500 2.051 1.579 1.860 1.720 1.720 C 1.860 1.579 2.051 1.500 2.250 1.500 L 17.255 1.500 C 17.454 1.500 17.645 1.579 17.786 1.720 C 17.926 1.860 18.005 2.051 18.005 2.250 L 18.005 12.754 Z M 13.504 16.055 C 13.504 16.254 13.425 16.445 13.284 16.586 C 13.144 16.726 12.953 16.805 12.754 16.805 L 6.752 16.805 C 6.553 16.805 6.362 16.726 6.221 16.586 C 6.081 16.445 6.001 16.254 6.001 16.055 C 6.001 15.856 6.081 15.665 6.221 15.525 C 6.362 15.384 6.553 15.305 6.752 15.305 L 12.754 15.305 C 12.953 15.305 13.144 15.384 13.284 15.525 C 13.425 15.665 13.504 15.856 13.504 16.055 Z" fill="currentColor"/>' +
  '<path transform="translate(8.15 16)" d="M 0 0 L 3.701 0" fill="none" stroke="currentColor" stroke-width="1.15" stroke-linecap="round" stroke-linejoin="round"/>' +
  '<path transform="translate(10 10.93)" d="M 0 2.590 L 0 0" fill="none" stroke="currentColor" stroke-width="1.15" stroke-linecap="round" stroke-linejoin="round"/>' +
  '<path transform="translate(6.3 5.38)" d="M 1.420 6.616 C 0.980 6.273 0.624 5.834 0.378 5.332 C 0.132 4.831 0.002 4.281 0.000 3.723 C -0.011 1.717 1.606 0.047 3.611 0.001 C 4.389 -0.017 5.152 0.208 5.793 0.648 C 6.435 1.087 6.921 1.718 7.184 2.449 C 7.447 3.181 7.473 3.977 7.258 4.724 C 7.043 5.471 6.598 6.132 5.987 6.612 C 5.852 6.716 5.742 6.850 5.667 7.003 C 5.592 7.156 5.552 7.325 5.551 7.495 L 5.551 7.773 C 5.551 7.871 5.512 7.965 5.443 8.035 C 5.373 8.104 5.279 8.143 5.181 8.143 L 2.220 8.143 C 2.122 8.143 2.028 8.104 1.959 8.035 C 1.889 7.965 1.850 7.871 1.850 7.773 L 1.850 7.495 C 1.850 7.326 1.811 7.158 1.737 7.006 C 1.662 6.854 1.554 6.720 1.420 6.616 Z" fill="none" stroke="currentColor" stroke-width="1.15" stroke-linecap="round" stroke-linejoin="round"/>' +
  '<path transform="translate(8.52 9.45)" d="M 0 0 L 1.480 1.480 L 2.960 0" fill="none" stroke="currentColor" stroke-width="1.15" stroke-linecap="round" stroke-linejoin="round"/>')

export const ApiInventoryIcon = railIcon('ApiInventoryIcon',
  '<path transform="translate(3 2)" d="M 0.662 0 L 12.587 0 C 12.953 0 13.249 0.105 13.249 0.236 L 13.249 5.434 C 13.249 5.564 12.953 5.670 12.587 5.670 L 0.662 5.670 C 0.296 5.670 0 5.564 0 5.434 L 0 0.236 C 0 0.105 0.296 0 0.662 0 Z" fill="currentColor" opacity="0.2"/>' +
  '<g fill="none" stroke="currentColor" stroke-width="0.99" stroke-linecap="round" stroke-linejoin="round">' +
  '<path transform="translate(7.62 5.22)" d="M 4.006 0 L 0 0"/><path transform="translate(6.23 15.32)" d="M 7.012 0 L 0 0"/><path transform="translate(6.23 10.09)" d="M 4.056 0 L 0 0"/>' +
  '<path transform="translate(3 7.67)" d="M 0 0 L 12.872 0"/><path transform="translate(3 12.54)" d="M 0 0 L 13.249 0"/>' +
  '<path transform="translate(3 2.65)" d="M 0.643 0 L 12.228 0 C 12.584 0 12.872 0.282 12.872 0.631 L 12.872 14.525 C 12.872 14.874 12.584 15.157 12.228 15.157 L 0.643 15.157 C 0.288 15.157 0 14.874 0 14.525 L 0 0.631 C 0 0.282 0.288 0 0.643 0 Z"/></g>' +
  '<g fill="none" stroke="currentColor" stroke-width="0.92" stroke-linecap="round" stroke-linejoin="round" transform="translate(9.93 9.76)">' +
  '<path d="M 3.190 0 L 6.380 1.823 L 6.380 5.469 L 3.190 7.292 L 0 5.469 L 0 1.823 L 3.190 0 Z"/><path d="M 0 1.823 L 3.190 3.646 L 6.380 1.823"/><path d="M 3.190 7.292 L 3.190 3.646"/></g>')

// the folded-corner sheet only: the product doesn't show the glyphs the Figma component has under it
export const DesignIcon = railIcon('DesignIcon',
  '<path transform="translate(11.88 2.5)" d="M 4.375 4.375 L 0 4.375 L 0 0 L 4.375 4.375 Z" fill="currentColor" opacity="0.2"/>' +
  '<path transform="translate(3.13 1.88)" d="M 0.625 7.5 C 0.790 7.5 0.949 7.434 1.066 7.316 C 1.184 7.199 1.25 7.040 1.25 6.875 L 1.25 1.250 L 8.125 1.250 L 8.125 5 C 8.125 5.165 8.190 5.324 8.308 5.441 C 8.425 5.559 8.584 5.625 8.75 5.625 L 12.5 5.625 L 12.5 6.875 C 12.5 7.040 12.565 7.199 12.683 7.316 C 12.800 7.434 12.959 7.5 13.125 7.5 C 13.290 7.5 13.449 7.434 13.566 7.316 C 13.684 7.199 13.75 7.040 13.75 6.875 L 13.75 5 C 13.750 4.917 13.733 4.836 13.702 4.760 C 13.671 4.684 13.625 4.615 13.567 4.557 L 9.192 0.182 C 9.134 0.124 9.065 0.078 8.989 0.047 C 8.913 0.016 8.832 0 8.75 0 L 1.25 0 C 0.918 0 0.600 0.131 0.366 0.366 C 0.131 0.600 0 0.918 0 1.250 L 0 6.875 C 0 7.040 0.065 7.199 0.183 7.316 C 0.300 7.434 0.459 7.5 0.625 7.5 Z M 9.375 2.133 L 11.616 4.375 L 9.375 4.375 L 9.375 2.133 Z" fill="currentColor"/>')

// MDS - Mystic Design System › Gateway (node 1640:6021), exported at 2×, drawn at half scale
export const GatewayIcon = railIcon('GatewayIcon',
  '<g transform="scale(0.5)" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round">' +
  '<path d="M20 17C21.6569 17 23 18.3431 23 20C23 21.6569 21.6569 23 20 23C18.3431 23 17 21.6569 17 20C17 18.3431 18.3431 17 20 17Z"/>' +
  '<path d="M35.5001 28H28.8286C28.2982 27.9999 27.7896 27.7891 27.4146 27.414L22.1211 22.121M35.5001 12L28.8286 12C28.2982 12.0001 27.7896 12.2109 27.4146 12.586L22.1196 17.8805"/>' +
  '<path d="M26.5 20H23"/><path d="M35.5 20H32.5"/>' +
  '<path d="M11 28H11.1715C11.7019 27.9999 12.2105 27.7891 12.5855 27.414L17.8805 22.1195"/>' +
  '<path d="M4.5 28H5"/><path d="M4.5 20H17"/>' +
  '<path d="M12.359 12.4C12.0165 12.1425 11.6 12.0023 11.1715 12H4.5"/><path d="M16.6216 16.6215L17.8791 17.879"/></g>')
