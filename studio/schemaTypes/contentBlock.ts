import {defineField, defineType} from 'sanity'

export const contentBlock = defineType({
  name: 'contentBlock',
  title: 'Content block',
  type: 'object',
  fields: [
    defineField({name: 'text', title: 'Text', type: 'text'}),
    defineField({
      name: 'image',
      title: 'Image',
      type: 'image',
      options: {hotspot: true},
      fields: [
        defineField({
          name: 'alt',
          title: 'Alt text',
          type: 'string',
          description: 'Important for SEO and accessibility.',
        }),
      ],
    }),
  ],
})
