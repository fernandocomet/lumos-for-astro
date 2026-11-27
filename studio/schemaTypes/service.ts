import {defineArrayMember, defineField, defineType} from 'sanity'

export const service = defineType({
  name: 'service',
  title: 'Service',
  type: 'document',
  fields: [
    defineField({
      name: 'heroTitle',
      title: 'Hero title',
      type: 'string',
      validation: (rule) => rule.required(),
    }),
    defineField({
      name: 'slug',
      title: 'Slug',
      type: 'slug',
      options: {source: 'heroTitle', maxLength: 96},
      validation: (rule) => rule.required(),
    }),
    defineField({name: 'heroH2', title: 'Hero H2', type: 'string'}),
    defineField({name: 'heroH3', title: 'Hero H3', type: 'string'}),
    defineField({
      name: 'heroTag',
      title: 'Hero tag',
      type: 'string',
      description: 'Free text, like a hashtag',
    }),
    defineField({name: 'heroContent', title: 'Hero content', type: 'text'}),
    defineField({
      name: 'heroImage',
      title: 'Hero image',
      type: 'image',
      options: {hotspot: true},
      fields: [defineField({name: 'alt', title: 'Alt text', type: 'string'})],
    }),
    defineField({
      name: 'sections',
      title: 'Sections',
      type: 'array',
      of: [defineArrayMember({type: 'section'})],
    }),
  ],
  orderings: [
    {title: 'Hero title', name: 'heroTitleAsc', by: [{field: 'heroTitle', direction: 'asc'}]},
  ],
  preview: {select: {title: 'heroTitle', subtitle: 'heroTag', media: 'heroImage'}},
})
