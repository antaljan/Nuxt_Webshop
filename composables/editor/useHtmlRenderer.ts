import DOMPurify from 'isomorphic-dompurify'

import {
  renderMdiIcons
} from './useIconRenderer'

const ALLOWED_ATTR = [
  'style',
  'class',
  'src',
  'alt',
  'href',
  'target',
  'rel'
]

export function renderHtml(
  html?: string
): string {

  const clean =
    DOMPurify.sanitize(
      html || '',
      {
        ALLOWED_ATTR
      }
    )

  return renderMdiIcons(clean)

}