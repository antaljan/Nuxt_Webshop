export function renderMdiIcons(
  html: string
) {

  return html.replace(

    /\[(mdi-[^\]]+)\]/g,

    '<span class="mdi $1"></span>'

  )

}