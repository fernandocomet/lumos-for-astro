import type {StructureResolver} from 'sanity/structure'

export const structure: StructureResolver = (S) =>
  S.list()
    .title('Content')
    .items([
      S.listItem()
        .title('Works')
        .schemaType('work')
        .child(
          S.documentTypeList('work')
            .title('Works')
            .defaultOrdering([{field: 'name', direction: 'asc'}]),
        ),
      S.listItem()
        .title('Services')
        .schemaType('service')
        .child(
          S.documentTypeList('service')
            .title('Services')
            .defaultOrdering([{field: 'heroTitle', direction: 'asc'}]),
        ),
      S.listItem()
        .title('Vibe Coding')
        .schemaType('vibecoding')
        .child(
          S.documentTypeList('vibecoding')
            .title('Vibe Coding')
            .defaultOrdering([{field: 'date', direction: 'desc'}]),
        ),
      S.divider(),
      S.listItem()
        .title('FAQs')
        .schemaType('faq')
        .child(
          S.documentTypeList('faq')
            .title('FAQs')
            .defaultOrdering([{field: 'order', direction: 'asc'}]),
        ),
      S.listItem()
        .title('Testimonials')
        .schemaType('testimonial')
        .child(
          S.documentTypeList('testimonial')
            .title('Testimonials')
            .defaultOrdering([{field: 'order', direction: 'asc'}]),
        ),
    ])
