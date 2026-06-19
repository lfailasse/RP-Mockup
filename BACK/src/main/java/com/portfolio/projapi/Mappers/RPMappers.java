package com.portfolio.projapi.Mappers;

import org.mapstruct.Mapper;
import org.mapstruct.Mapping;
import org.mapstruct.MappingTarget;
import org.mapstruct.NullValuePropertyMappingStrategy;

import com.portfolio.projapi.Models.EntityRP;
import com.portfolio.projapi.Models.EntityRPItems;

public class RPMappers {

    @Mapper(componentModel = "spring", nullValuePropertyMappingStrategy = NullValuePropertyMappingStrategy.IGNORE)
    public interface DTOtoEntityRP {

        @Mapping(target = "rpitems", ignore = true)
        void updateEntityFromDTO(EntityRP src, @MappingTarget EntityRP target);
    }

    @Mapper(componentModel = "spring", nullValuePropertyMappingStrategy = NullValuePropertyMappingStrategy.IGNORE)
    public interface RPItemMapper {

        void updateEntityFromDTO(EntityRPItems src, @MappingTarget EntityRPItems target);

        default void updateWithEntityRP(EntityRPItems src, @MappingTarget EntityRPItems target, EntityRP parent) {
            updateEntityFromDTO(src, target);
            target.setEntityRP(parent);
        }
    }
}
