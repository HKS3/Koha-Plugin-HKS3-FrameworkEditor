package Koha::Plugin::HKS3::FrameworkEditor::Controller;

use Mojo::Base 'Mojolicious::Controller';

use C4::Context;
use Koha::AuthorisedValueCategories;
use Koha::Authority::Types;
use Koha::BiblioFrameworks;
use Koha::Caches;
use Koha::Database;
use List::MoreUtils qw(uniq);
use Mojo::JSON qw(decode_json encode_json);

sub drop_framework_cache {
    my @frameworks = @_;

    my $cache = Koha::Caches->get_instance();
    for my $frameworkcode (@frameworks) {
        $cache->clear_from_cache("MarcStructure-0-$frameworkcode");
        $cache->clear_from_cache("MarcStructure-1-$frameworkcode");
        $cache->clear_from_cache("MarcSubfieldStructure-$frameworkcode");
        $cache->clear_from_cache("MarcCodedFields-$frameworkcode");
    }
}

sub get_frameworks {
    my $c = shift->openapi->valid_input or return;

    my $frameworks = Koha::BiblioFrameworks->search( {}, { order_by => ['frameworktext'] } )->unblessed;

    unshift @$frameworks, {
        frameworkcode => '',
        frameworktext => 'Default framework',
    };

    return $c->render(
        status => 200,
        openapi => $frameworks
    );
}

sub get_authorised_values {
    my $c = shift->openapi->valid_input or return;
    my @avs = Koha::AuthorisedValueCategories->search->get_column('category_name');
    return $c->render(
        status => 200,
        openapi => \@avs,
    );
}

sub get_authtypecodes {
    my $c = shift->openapi->valid_input or return;
    my @atcs = uniq( "", map { $_->authtypecode } Koha::Authority::Types->search->as_list );
    return $c->render(
        status => 200,
        openapi => \@atcs,
    );
}

sub get_tags {
    my $c = shift->openapi->valid_input or return;

    my $schema = Koha::Database->new->schema;
    my %tags = map {
        ($_->tagfield, $_->liblibrarian)
    } $schema->resultset('MarcTagStructure')->search(
        {},
        {
            select => [qw/tagfield liblibrarian/],
            group_by => [qw/tagfield liblibrarian/],
        }
    )->all;
    
    return $c->render(
        status => 200,
        openapi => \%tags,
    );
}

sub get_value_builders {
    my $c = shift->openapi->valid_input or return;

    ### stolen from marc_subfield_structure.pl
    # build value_builder list
    my @value_builder = ('');

    # read value_builder directory.
    # 2 cases here : on CVS install, $cgidir does not need a /cgi-bin
    # on a standard install, /cgi-bin need to be added.
    # test one, then the other
    my $cgidir = C4::Context->config('intranetdir') . "/cgi-bin";
    my $dir_h;
    unless ( opendir( $dir_h, "$cgidir/cataloguing/value_builder" ) ) {
        $cgidir = C4::Context->config('intranetdir');
        opendir( $dir_h, "$cgidir/cataloguing/value_builder" )
          || die "can't opendir $cgidir/value_builder: $!";
    }
    while ( my $line = readdir($dir_h) ) {
        if ( $line =~ /\.pl$/ &&
             $line !~ /EXAMPLE\.pl$/ ) { # documentation purposes
            push( @value_builder, $line );
        }
    }
    @value_builder= sort {$a cmp $b} @value_builder;
    closedir $dir_h;
    ###

    return $c->render(
        status => 200,
        openapi => \@value_builder,
    );
}

sub get_field_settings {
    my $c = shift->openapi->valid_input or return;

    my @frameworks = split ",", $c->param('frameworks');
    if (!@frameworks) {
        @frameworks = '';
    }

    my $schema = Koha::Database->new->schema;
    my @fields = map {
        +{
            tagfield      => $_->tagfield,
            liblibrarian  => $_->liblibrarian,
            libopac       => $_->libopac,
            repeatable    => !!$_->repeatable,
            mandatory     => !!$_->mandatory,
            important     => !!$_->important,
            frameworkcode => $_->frameworkcode,
            authorised_value => $_->get_column('authorised_value'),
            ind1_defaultvalue => $_->ind1_defaultvalue,
            ind2_defaultvalue => $_->ind2_defaultvalue,
        }
    } $schema->resultset('MarcTagStructure')->search(
        {
            frameworkcode => { -in => \@frameworks },
            tagfield      => { -in => [split ",", $c->param('tags')] },
        },
    )->all;

    return $c->render(
        status => 200,
        openapi => \@fields,
    );
}

sub get_subfield_settings {
    my $c = shift->openapi->valid_input or return;

    my @frameworks = split ",", $c->param('frameworks');
    if (!@frameworks) {
        @frameworks = '';
    }

    my $schema = Koha::Database->new->schema;
    my @subfields = map {
        +{
            liblibrarian  => $_->liblibrarian,
            libopac       => $_->libopac,
            repeatable    => !!$_->repeatable,
            mandatory     => !!$_->mandatory,
            important     => !!$_->important,
            frameworkcode => $_->frameworkcode,
            tag           => $_->tagfield,
            code          => $_->tagsubfield,
            hidden        => $_->hidden,
            value_builder => $_->value_builder,
            authtypecode  => $_->authtypecode,
            defaultvalue  => $_->defaultvalue,
            authorised_value => $_->get_column('authorised_value'),
        }
    } $schema->resultset('MarcSubfieldStructure')->search(
        {
            frameworkcode => { -in => \@frameworks },
            tagfield      => { -in => [split ",", $c->param('tags')] },
            tagsubfield   => { -in => [split ",", $c->param('codes')] },
        },
    )->all;

    return $c->render(
        status => 200,
        openapi => \@subfields,
    );
}

sub post_field_settings {
    my $c = shift->openapi->valid_input or return;

    my $body = $c->req->json;

    my %changes;
    for (qw(liblibrarian libopac value_builder ind1_defaultvalue ind2_defaultvalue authorised_value)) {
        if (exists $body->{$_}) {
            $changes{$_} = $body->{$_};
        }
    }
    for (qw(repeatable mandatory important)) {
        if (exists $body->{$_}) {
            $changes{$_} = 0+$body->{$_};
        }
    }

    my $schema = Koha::Database->new->schema;
    $schema->resultset('MarcTagStructure')->search({
        frameworkcode => { -in => $body->{frameworks} },
        tagfield      => $body->{tag},
    })->update_all(\%changes);

    drop_framework_cache($body->{frameworks}->@*);

    return $c->render(
        status => 204,
        openapi => {},
    );
}

sub post_subfield_settings {
    my $c = shift->openapi->valid_input or return;

    my $body = $c->req->json;

    my %changes;
    for (qw(liblibrarian libopac hidden value_builder authtypecode defaultvalue authorised_value)) {
        if (exists $body->{$_}) {
            $changes{$_} = $body->{$_};
        }
    }
    for (qw(repeatable mandatory important)) {
        if (exists $body->{$_}) {
            $changes{$_} = 0+$body->{$_};
        }
    }

    my $schema = Koha::Database->new->schema;
    $schema->resultset('MarcSubfieldStructure')->search({
            frameworkcode => { -in => $body->{frameworks} },
            tagfield      => { -in => $body->{tags} },
            tagsubfield   => { -in => $body->{codes} },
    })->update_all(\%changes);

    drop_framework_cache($body->{frameworks}->@*);

    return $c->render(
        status => 204,
        openapi => {},
    );
}

sub create_field {
    my $c = shift->openapi->valid_input or return;

    my $body = $c->req->json;

    my $schema = Koha::Database->new->schema;

    $schema->resultset('MarcTagStructure')->create({
        tagfield      => $body->{tagfield},
        liblibrarian  => $body->{liblibrarian},
        libopac       => $body->{libopac},
        repeatable    => 0+$body->{repeatable},
        mandatory     => 0+$body->{mandatory},
        important     => 0+$body->{important},
        frameworkcode => $body->{frameworkcode},
        authorised_value => $body->{authorised_value},
        ind1_defaultvalue => $body->{ind1_defaultvalue},
        ind2_defaultvalue => $body->{ind2_defaultvalue},
    });

    drop_framework_cache($body->{frameworkcode});

    return $c->render(
        status => 204,
        openapi => {},
    );
}

sub create_subfield {
    my $c = shift->openapi->valid_input or return;

    my $body = $c->req->json;

    my $schema = Koha::Database->new->schema;

    $schema->resultset('MarcSubfieldStructure')->create({
        tagfield         => $body->{tag},
        tagsubfield      => $body->{code},
        liblibrarian     => $body->{liblibrarian} || "Subfield $body->{code}",
        libopac          => $body->{libopac}      || "Subfield $body->{code}",
        repeatable       => $body->{repeatable},
        mandatory        => $body->{mandatory},
        important        => $body->{important},
        tab              => substr($body->{tag}, 0, 1),
        authorised_value => $body->{authorised_value},
        authtypecode     => $body->{authtypecode},
        value_builder    => $body->{value_builder},
        hidden           => $body->{hidden},
        frameworkcode    => $body->{frameworkcode},
        defaultvalue     => $body->{default_value},
    });

    drop_framework_cache($body->{frameworkcode});

    return $c->render(
        status => 204,
        openapi => {},
    );
}

1;
