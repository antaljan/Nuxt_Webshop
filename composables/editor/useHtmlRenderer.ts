import DOMPurify from 'isomorphic-dompurify'

import {
  renderMdiIcons
} from './useIconRenderer'

export function renderHtml(
  html: string
) {

  const clean =
    DOMPurify.sanitize(
      html || '',
      {
        ALLOWED_ATTR: [
          'style',
          'class',
          'src',
          'alt',
          'href',
          'target',
          'rel'
        ]
      }
    )

  return renderMdiIcons(clean)

}